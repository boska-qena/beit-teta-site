/* Beit Teta POS backend (Google Apps Script, standalone project that opens one Google Sheet by ID).
   Storage: sheet "config" A1 = menu JSON, sheet "orders" = one row per order.
   PIN hashes live in Script Properties, never in the sheet or the client. */
var SHEET_ID = "1Lz0wtCwiwKWI28PmsQloigdcQi8PrackT3F4_pETm9s"; /* the "Beit Teta POS" sheet. An ID is not a secret; access is controlled by Google sharing. */
var ORDER_HEAD = ["uid","no","time","mode","name","phone","address","km","fee","subtotal","total","lines","note","lat","lon","src"];
var HOT_RE = /شاي|قهوة|كرك|زردة|نسكافيه|كابتشينو|لاتيه|اسبريسو/;

function doGet() { return out_({ ok: true, service: "teta-pos" }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    return out_({ ok: true, data: route_(req) });
  } catch (err) {
    var msg = (typeof err === "string") ? err : "server_error";
    if (typeof err !== "string") console.error(String(err && err.stack || err));
    return out_({ ok: false, error: msg });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function route_(r) {
  var a = String(r.action || "");
  if (a === "status") return { setup: !!prop_("MGR") };
  if (a === "setup") return setup_(r);
  if (a === "menu") { auth_(r.token, "cashier"); return { menu: loadMenu_() }; } /* nothing but "status" is readable without a session */
  if (a === "pair") return pair_(r.code, r.name);
  if (a === "login") return login_(r.pin, r.device);
  if (a === "logout") { dropSession_(r.token); return { ok: true }; }
  if (a === "auth") { return { role: auth_(r.token, "cashier") }; }
  if (a === "createOrder") { auth_(r.token, "cashier"); return { order: createOrder_(r.order) }; }
  if (a === "listOrders") { var role = auth_(r.token, "cashier"); return { orders: listOrders_(role === "manager" ? 500 : 40) }; }
  if (a === "saveMenu") { auth_(r.token, "manager"); return { menu: saveMenu_(r.menu, r.baseRev) }; }
  if (a === "deleteOrder") { auth_(r.token, "manager"); return { deleted: deleteOrder_(r.uid) }; }
  if (a === "setPin") { auth_(r.token, "manager"); return setPin_(r.which, r.newPin); }
  if (a === "createPairCode") { auth_(r.token, "manager"); return createPairCode_(); }
  if (a === "listDevices") { auth_(r.token, "manager"); return { devices: listDevices_() }; }
  if (a === "revokeDevice") { auth_(r.token, "manager"); return { revoked: revokeDevice_(r.id) }; }
  if (a === "revokeAll") { auth_(r.token, "manager"); setProp_("SESS", "{}"); return { ok: true }; }
  throw "unknown_action";
}

/* ---------- helpers ---------- */
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, v); }
function sheet_(n) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); if (n === "orders") { s.appendRow(ORDER_HEAD); s.setFrozenRows(1); } }
  return s;
}
function str_(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max); }
function num_(v, lo, hi) { var n = Number(v); if (!isFinite(n) || n < lo || n > hi) throw "bad_number"; return n; }
function id_(v) { v = String(v == null ? "" : v); return /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : ""; }
function cell_(s) { s = String(s); return /^[=+\-@]/.test(s) ? "'" + s : s; } /* no spreadsheet formulas from user text */
function hash_(salt, pin) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ":" + pin, Utilities.Charset.UTF_8);
  return d.map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join("");
}
function storePin_(key, pin) {
  pin = String(pin == null ? "" : pin);
  if (pin.length < 6 || pin.length > 32) throw "bad_pin_length";
  var salt = Utilities.getUuid();
  setProp_(key, salt + "$" + hash_(salt, pin));
}
function checkPin_(key, pin) {
  var v = prop_(key); if (!v) return false;
  var p = v.split("$");
  return hash_(p[0], String(pin == null ? "" : pin)) === p[1];
}
/* DEVICES. A login needs two things: a device secret (given once to a device the owner/manager enrolled) and the PIN.
   The PIN guess limit is kept PER DEVICE (5 wrong -> that device waits 60 s). Someone who only knows the public URL has no
   device secret, so he can neither guess PINs nor lock anyone out: his login attempts fail with device_unknown and touch no
   counter. Device secrets are 256-bit random values stored on the server only as hashes; the manager can list and revoke them. */
function devs_() { try { return JSON.parse(prop_("DEV") || "{}"); } catch (e) { return {}; } }
function saveDevs_(d) { setProp_("DEV", JSON.stringify(d)); }
function devKey_(secret) { return hash_("dev", String(secret == null ? "" : secret)); }
function createDevice_(name) {
  var d = devs_(); if (Object.keys(d).length >= 20) throw "too_many_devices";
  var secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  d[devKey_(secret)] = { n: str_(name, 30) || "جهاز", c: Date.now(), f: 0, u: 0 };
  saveDevs_(d); return secret;
}
function createPairCode_() {
  var p = {}; try { p = JSON.parse(prop_("PAIR") || "{}"); } catch (e) {}
  var now = Date.now(); Object.keys(p).forEach(function (k) { if (p[k] < now) delete p[k]; });
  if (Object.keys(p).length >= 5) throw "too_many_codes";
  var code = Utilities.getUuid().replace(/-/g, "").slice(0, 10);
  p[hash_("pair", code)] = now + 10 * 60 * 1000;
  setProp_("PAIR", JSON.stringify(p));
  return { code: code, expiresInMin: 10 };
}
/* Enrolling a device: needs a one-time code the manager made (10 min, single use). Guessing is limited globally, which can
   only delay enrolling NEW devices; daily logins never go through this path. */
function pair_(code, name) {
  if (!prop_("MGR")) throw "not_setup";
  var f = JSON.parse(prop_("PFAIL") || '{"n":0,"until":0}');
  if (f.until > Date.now()) throw "locked";
  var p = {}; try { p = JSON.parse(prop_("PAIR") || "{}"); } catch (e) {}
  var k = hash_("pair", String(code == null ? "" : code).trim()), now = Date.now();
  if (!p[k] || p[k] < now) {
    f.n++; if (f.n >= 5) { f.until = now + 60000; f.n = 0; }
    setProp_("PFAIL", JSON.stringify(f));
    throw "bad_pair_code";
  }
  delete p[k]; setProp_("PAIR", JSON.stringify(p));
  return { device: createDevice_(name) };
}
function listDevices_() {
  var d = devs_();
  return Object.keys(d).map(function (k) { return { id: k.slice(0, 16), name: d[k].n, created: d[k].c }; });
}
function revokeDevice_(id) {
  id = String(id || ""); var d = devs_(), hit = false;
  Object.keys(d).forEach(function (k) { if (k.slice(0, 16) === id) { delete d[k]; hit = true; } });
  if (!hit) return false;
  saveDevs_(d);
  var s = sessions_(); Object.keys(s).forEach(function (k) { if (s[k].d === id) delete s[k]; }); setProp_("SESS", JSON.stringify(s));
  return true;
}
/* Sessions: random 256-bit token returned once; only its hash is stored. 8 h lifetime, revocable (logout / revokeAll /
   changing the manager PIN). Token checks never touch the PIN lockout. */
var SESSION_MS = 8 * 60 * 60 * 1000;
function sessions_() {
  var s = {}; try { s = JSON.parse(prop_("SESS") || "{}"); } catch (e) {}
  var now = Date.now(), keep = {};
  Object.keys(s).forEach(function (k) { if (s[k].e > now) keep[k] = s[k]; });
  return keep;
}
function login_(pin, device) {
  if (!prop_("MGR")) throw "not_setup";
  var d = devs_(), key = devKey_(device), rec = d[key];
  if (!rec) throw "device_unknown"; /* no counter touched: strangers cannot lock anyone out */
  if (rec.u > Date.now()) throw "locked";
  var role = checkPin_("MGR", pin) ? "manager" : (prop_("CSH") && checkPin_("CSH", pin)) ? "cashier" : "";
  if (!role) {
    rec.f = (rec.f || 0) + 1; if (rec.f >= 5) { rec.u = Date.now() + 60000; rec.f = 0; }
    saveDevs_(d); throw "bad_pin";
  }
  if (rec.f) { rec.f = 0; saveDevs_(d); }
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  var s = sessions_(), ks = Object.keys(s);
  if (ks.length >= 40) { ks.sort(function (a, b) { return s[a].e - s[b].e; }); delete s[ks[0]]; }
  s[hash_("sess", token)] = { r: role, e: Date.now() + SESSION_MS, d: key.slice(0, 16) };
  setProp_("SESS", JSON.stringify(s));
  return { token: token, role: role, expiresInMin: SESSION_MS / 60000 };
}
function dropSession_(token) {
  var s = sessions_(); delete s[hash_("sess", String(token || ""))]; setProp_("SESS", JSON.stringify(s));
}
function auth_(token, need) {
  if (!prop_("MGR")) throw "not_setup";
  var t = String(token || "");
  if (t.length < 32 || t.length > 100) throw "bad_token";
  var e = sessions_()[hash_("sess", t)];
  if (!e) throw "bad_token";
  if (need === "manager" && e.r !== "manager") throw "forbidden";
  return e.r;
}
/* First-time setup is NOT open to visitors. The owner (signed in to the restaurant's Google account) runs armSetup()
   in the Apps Script editor. It prints a one-time code (valid 60 minutes, single use) in the editor's execution log,
   which only the account owner can open. Only a caller who presents that code can create the manager PIN. */
function armSetup() {
  var code = Utilities.getUuid().replace(/-/g, "").slice(0, 12);
  var salt = Utilities.getUuid();
  setProp_("SETUP", salt + "$" + hash_(salt, code) + "$" + (Date.now() + 60 * 60 * 1000));
  Logger.log("ONE-TIME SETUP CODE (valid 60 min, single use): " + code);
}
/* Owner-only maintenance, run from the editor. NOT reachable from the web (not in route_). */
function resetEverything() {
  PropertiesService.getScriptProperties().deleteAllProperties();
  var ss = SpreadsheetApp.openById(SHEET_ID);
  ["config", "orders"].forEach(function (n) { var s = ss.getSheetByName(n); if (s) ss.deleteSheet(s); });
}
function setup_(r) {
  if (prop_("MGR")) throw "already_setup";
  var f = JSON.parse(prop_("FAIL") || '{"n":0,"until":0}');
  if (f.until > Date.now()) throw "locked";
  var v = prop_("SETUP"); if (!v) throw "setup_closed";
  var p = v.split("$");
  if (Date.now() > Number(p[2])) { PropertiesService.getScriptProperties().deleteProperty("SETUP"); throw "setup_closed"; }
  if (hash_(p[0], String(r.code == null ? "" : r.code).trim()) !== p[1]) {
    f.n++; if (f.n >= 5) { f.until = Date.now() + 60000; f.n = 0; }
    setProp_("FAIL", JSON.stringify(f));
    throw "bad_setup_code";
  }
  storePin_("MGR", r.pin);
  PropertiesService.getScriptProperties().deleteProperty("SETUP"); /* single use */
  var m = cleanMenu_(r.menu, { rev: 0 });
  sheet_("config").getRange("A1").setValue(JSON.stringify(m));
  sheet_("orders");
  return { menu: m, device: createDevice_(r.deviceName || "جهاز المدير") }; /* the setup device is enrolled automatically */
}
function setPin_(which, pin) {
  if (which === "manager") { storePin_("MGR", pin); setProp_("SESS", "{}"); }
  else if (which === "cashier") {
    if (checkPin_("MGR", pin)) throw "same_as_manager";
    storePin_("CSH", pin);
    var ss0 = sessions_(); Object.keys(ss0).forEach(function (k) { if (ss0[k].r === "cashier") delete ss0[k]; }); setProp_("SESS", JSON.stringify(ss0)); /* old cashier sessions end when the PIN changes */
  } else throw "bad_which";
  return { ok: true };
}

/* ---------- menu ---------- */
function loadMenu_() {
  var v = sheet_("config").getRange("A1").getValue();
  if (!v) throw "not_setup";
  return JSON.parse(v);
}
function cleanMenu_(m, prev) {
  if (!m || typeof m !== "object") throw "bad_menu";
  var cats = [], seen = {}, items = [], iseen = {}, saved = [], sseen = {};
  (m.cats || []).slice(0, 40).forEach(function (c) {
    var id = id_(c && c.id), label = str_(c && c.label, 40);
    if (!id || !label || seen[id]) return;
    seen[id] = 1; cats.push({ id: id, label: label, hidden: !!c.hidden });
  });
  if (!cats.length) throw "no_categories";
  (m.items || []).slice(0, 300).forEach(function (it) {
    var id = id_(it && it.id), n = str_(it && it.n, 60), c = id_(it && it.c);
    if (!id || !n || iseen[id] || !seen[c]) return;
    var p = Math.round(num_(it.p, 0, 100000) * 100) / 100;
    iseen[id] = 1; items.push({ id: id, c: c, n: n, p: p, hidden: !!it.hidden });
  });
  var s = m.settings || {};
  var settings = {
    name: str_(s.name, 60) || "بيت تيتا",
    rate: Math.round(num_(s.rate, 0, 1000) * 100) / 100,
    lat: num_(s.lat, -90, 90), lon: num_(s.lon, -180, 180)
  };
  (m.saved || []).slice(0, 50).forEach(function (a) {
    var id = id_(a && a.id), name = str_(a && a.name, 60);
    if (!id || !name || sseen[id]) return;
    var o = { id: id, name: name };
    if (a.km != null && a.km !== "") o.km = Math.round(num_(a.km, 0.01, 100) * 100) / 100;
    if (a.lat != null && a.lat !== "" && a.lon != null && a.lon !== "") { o.lat = num_(a.lat, -90, 90); o.lon = num_(a.lon, -180, 180); }
    if (o.km == null && o.lat == null) return;
    sseen[id] = 1; saved.push(o);
  });
  var out = { rev: (prev.rev || 0) + 1, cats: cats, items: items, settings: settings, saved: saved };
  if (JSON.stringify(out).length > 45000) throw "menu_too_big"; /* a sheet cell holds 50,000 characters */
  return out;
}
function saveMenu_(menu, baseRev) {
  var cur = loadMenu_();
  if (Number(baseRev) !== cur.rev) throw "conflict";
  var m = cleanMenu_(menu, cur);
  sheet_("config").getRange("A1").setValue(JSON.stringify(m));
  return m;
}

/* ---------- orders ---------- */
function haversine_(a, b, c, d) {
  var R = 6371.0088, r = Math.PI / 180, dl = (c - a) * r, dn = (d - b) * r;
  var x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
  return 2 * R * Math.asin(Math.sqrt(x));
}
function createOrder_(o) {
  if (!o || typeof o !== "object") throw "bad_order";
  var uid = String(o.uid || ""); if (!/^[A-Za-z0-9-]{8,40}$/.test(uid)) throw "bad_uid";
  var s = sheet_("orders"), last = s.getLastRow();
  if (last > 1) {
    var uids = s.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < uids.length; i++) if (uids[i][0] === uid) return rowToOrder_(s.getRange(i + 2, 1, 1, ORDER_HEAD.length).getValues()[0]); /* idempotent retry */
  }
  var menu = loadMenu_(), byId = {};
  menu.items.forEach(function (it) { byId[it.id] = it; });
  var lines = [], cents = 0;
  if (!Array.isArray(o.lines) || !o.lines.length || o.lines.length > 80) throw "empty_cart";
  o.lines.forEach(function (l) {
    var it = byId[String(l && l.id)], q = Number(l && l.q);
    if (!it || it.hidden) throw "unknown_item";
    if (!isFinite(q) || q < 1 || q > 99 || Math.floor(q) !== q) throw "bad_qty";
    lines.push({ n: it.n, p: it.p, q: q });
    cents += Math.round(it.p * 100) * q;
  });
  var mode = o.mode === "pickup" ? "pickup" : o.mode === "delivery" ? "delivery" : "";
  if (!mode) throw "bad_mode";
  var km = 0, fee = 0, lat = "", lon = "";
  if (mode === "delivery") {
    if (o.lat != null && o.lon != null) { /* GPS fix sent: the server computes the straight-line distance itself */
      lat = num_(o.lat, -90, 90); lon = num_(o.lon, -180, 180);
      km = Math.round(num_(haversine_(menu.settings.lat, menu.settings.lon, lat, lon), 0.01, 100) * 100) / 100;
    } else {
      km = Math.round(num_(o.km, 0.01, 100) * 100) / 100; /* typed / saved-address distance, range-checked */
    }
    fee = Math.round(km * menu.settings.rate);
  }
  var src = String(o.src || "");
  if (mode === "delivery") {
    if (lat !== "") { if (src !== "gps" && src !== "pasted") throw "bad_src"; }
    else if (src !== "manual" && src !== "saved") throw "bad_src";
  } else src = "";
  var address = str_(o.address, 200);
  if (mode === "delivery" && !address && lat === "") throw "need_address";
  var phone = str_(o.phone, 20);
  if (phone && !/^[0-9+\s-]{5,20}$/.test(phone)) throw "bad_phone";
  var seq = Number(prop_("SEQ") || 0) + 1; setProp_("SEQ", String(seq));
  var sub = cents / 100, total = sub + fee, now = new Date();
  var row = [uid, seq, now.toISOString(), mode, cell_(str_(o.name, 60)), cell_(phone), cell_(address), km, fee, sub, total,
             JSON.stringify(lines), cell_(str_(o.note, 200)), lat, lon, src];
  s.appendRow(row);
  return rowToOrder_(row);
}
function rowToOrder_(r) {
  var lines = []; try { lines = JSON.parse(r[11]); } catch (x) {}
  return { uid: r[0], no: r[1], time: r[2], mode: r[3], name: r[4], phone: r[5], address: r[6], km: r[7], fee: r[8],
           subtotal: r[9], total: r[10], lines: lines, note: r[12], lat: r[13], lon: r[14], src: r[15] };
}
function listOrders_(max) {
  var s = sheet_("orders"), last = s.getLastRow();
  if (last < 2) return [];
  var n = Math.min(max, last - 1);
  var rows = s.getRange(last - n + 1, 1, n, ORDER_HEAD.length).getValues();
  return rows.map(rowToOrder_).reverse();
}
function deleteOrder_(uid) {
  var s = sheet_("orders"), last = s.getLastRow();
  if (last < 2) return false;
  var u = s.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < u.length; i++) if (u[i][0] === uid) { s.deleteRow(i + 2); return true; }
  return false;
}
