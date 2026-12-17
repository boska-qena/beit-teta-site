/* Beit Teta — menu, cart, WhatsApp order. No dependencies.
   The menu comes from the restaurant's own backend (the same one the cashier and the
   manager panel use), so a price the manager changes shows up here. If the backend is
   unreachable the page still works on the last menu it saved, and on the printed menu
   prices baked into this file as a last resort. */
(function () {
  "use strict";

  var API = "https://script.google.com/macros/s/AKfycbyS0GxgXqO0D7ZFLtabR0FjBD4gDt3cfKCc-5Hg_zAKWA70za18GtrLSKEzG9TzLjpECA/exec";
  var RATE = 7;            /* EGP per km, straight line, agreed with the cashier on WhatsApp */

  var FALLBACK = {
    cats: [
      { id: "zaatar", label: "منقوشة زعتر" },
      { id: "cheese", label: "منقوشة جبنة" },
      { id: "labneh", label: "منقوشة لبنة" },
      { id: "sweet", label: "حلا تيتا" },
      { id: "meat", label: "منقوشة لحمة" },
      { id: "saj", label: "صاج" },
      { id: "shawarma", label: "شاورما" },
      { id: "fried", label: "مقرمشات مقليّة" },
      { id: "mini", label: "ميني بايتس" },
      { id: "pizza", label: "بيتزا" },
      { id: "specials", label: "سيبشالتس بيت تيتا" },
      { id: "drinks", label: "مشروبات" }
    ],
    /* أسماء وأسعار منقولة حرفياً من منيو بيت تيتا الرسمي (الصفحتين)، بنفس ترتيب
       المنيو المطبوع. المشروبات السخنة مش موجودة على الموقع بقرار يحيى. */
    items: [
      { c: "zaatar", n: "منقوشة زعتر كلاسيك", p: 85 },
      { c: "zaatar", n: "منقوشة زعتر و خضار", p: 90 },
      { c: "zaatar", n: "منقوشة زعتر و جبنة", p: 130 },
      { c: "cheese", n: "منقوشة مكس اجبان", p: 140 },
      { c: "cheese", n: "منقوشة جبنة مع بسطرمة", p: 165 },
      { c: "cheese", n: "منقوشة جبنة و رومي مدخن", p: 160 },
      { c: "cheese", n: "منقوشة جبنة مع بيبرونس", p: 155 },
      { c: "cheese", n: "منقوشة جبنة و سجق", p: 170 },
      { c: "labneh", n: "منقوشة لبنة و خضار", p: 110 },
      { c: "labneh", n: "منقوشة لبنة و زعتر", p: 110 },
      { c: "labneh", n: "منقوشة لبنة و زعتر و خضار", p: 120 },
      { c: "sweet", n: "منقوشة زبدة وسكر قرفة", p: 80 },
      { c: "sweet", n: "منقوشة نوتيلا", p: 125 },
      { c: "sweet", n: "منقوشة بينت بتر ومربى", p: 110 },
      { c: "sweet", n: "منقوشة نوتيلا مالدينس", p: 190 },
      { c: "meat", n: "منقوشة صفيحة لحمة", p: 125 },
      { c: "meat", n: "منقوشة لحمة و جبنة", p: 160 },
      { c: "saj", n: "صاج زعتر", p: 90 },
      { c: "saj", n: "صاج جبنة", p: 90 },
      { c: "saj", n: "صاج لبنة وخضار", p: 90 },
      { c: "saj", n: "صاج زعتر وجبنة", p: 120 },
      { c: "saj", n: "صاج زعتر ولبنة وخضار", p: 110 },
      { c: "saj", n: "صاج جبنة وسجق", p: 125 },
      { c: "saj", n: "صاج جبنة وتركى", p: 130 },
      { c: "shawarma", n: "شاورما دجاج", p: 120 },
      { c: "shawarma", n: "شاورما لحمة", p: 145 },
      { c: "fried", n: "فرايز", p: 60 },
      { c: "fried", n: "سمبوسك جبنة 3 حبات", p: 60 },
      { c: "fried", n: "سمبوسك لحمة 3 حبات", p: 70 },
      { c: "fried", n: "كبة 3 حبات", p: 95 },
      { c: "mini", n: "ميني صفيحة بعلبكية", p: 35 },
      { c: "mini", n: "ميني بيتزا", p: 35 },
      { c: "mini", n: "ميني جبنة", p: 35 },
      { c: "mini", n: "ميني زعتر", p: 35 },
      { c: "mini", n: "ميني جبنة وهوت دوغ", p: 35 },
      { c: "pizza", n: "بيتزا بيبيروني", p: 145 },
      { c: "pizza", n: "بيتزا دجاج مع خضار", p: 180 },
      { c: "pizza", n: "بيتزا تيتا هيت لوفزر", p: 185 },
      { c: "specials", n: "بيكد بيض وجبنة وبسطرمة", p: 145 },
      { c: "specials", n: "بيكد بيض وسجق", p: 160 },
      { c: "specials", n: "دوبلكس زعتر وجبنة", p: 165 },
      { c: "specials", n: "بيستو و حلوم", p: 145 },
      { c: "drinks", n: "مياه", p: 15 },
      { c: "drinks", n: "كوكاكولا", p: 30 },
      { c: "drinks", n: "ليمون نعناع", p: 65 },
      { c: "drinks", n: "رايب", p: 65 },
      { c: "drinks", n: "برتقال", p: 90 },
      { c: "drinks", n: "بطيخ نعناع", p: 90 },
      { c: "drinks", n: "مانجا", p: 90 },
      { c: "drinks", n: "ليمون نعناع تفاح اخضر", p: 100 },
      { c: "drinks", n: "فراولة حليب", p: 100 }
    ]
  };

  var ORDER = ["zaatar", "cheese", "labneh", "sweet", "meat", "saj", "shawarma", "fried", "mini", "pizza", "specials", "drinks"];

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- menu data ---------- */
  var CACHE = "teta-pub-menu-v1";
  var MENU = { cats: FALLBACK.cats.slice(), items: FALLBACK.items.slice() };
  var PHOTOS = {};
  /* أسماء الأصناف → صور توضيحية محفوظة مع الموقع (مقاس صغير). بتظهر بس لما الإدارة
     مش ناشرة صورة للصنف من لوحة المدير؛ صورة المدير دايمًا بتغلب. */
  var REPO = {
    "فراولة حليب": "assets/images/menu/t051.webp",
    "منقوشة زعتر كلاسيك": "assets/images/menu/t001.webp",
    "منقوشة زعتر و خضار": "assets/images/menu/t002.webp",
    "منقوشة زعتر و جبنة": "assets/images/menu/t003.webp",
    "منقوشة مكس اجبان": "assets/images/menu/t004.webp",
    "منقوشة جبنة مع بسطرمة": "assets/images/menu/t005.webp",
    "منقوشة جبنة و رومي مدخن": "assets/images/menu/t006.webp",
    "منقوشة جبنة مع بيبرونس": "assets/images/menu/t007.webp",
    "منقوشة جبنة و سجق": "assets/images/menu/t008.webp",
    "منقوشة لبنة و خضار": "assets/images/menu/t009.webp",
    "منقوشة لبنة و زعتر": "assets/images/menu/t010.webp",
    "منقوشة لبنة و زعتر و خضار": "assets/images/menu/t011.webp",
    "منقوشة صفيحة لحمة": "assets/images/menu/t012.webp",
    "منقوشة لحمة و جبنة": "assets/images/menu/t013.webp",
    "صاج زعتر": "assets/images/menu/t014.webp",
    "صاج جبنة": "assets/images/menu/t015.webp",
    "صاج لبنة وخضار": "assets/images/menu/t016.webp",
    "صاج زعتر وجبنة": "assets/images/menu/t017.webp",
    "صاج زعتر ولبنة وخضار": "assets/images/menu/t018.webp",
    "صاج جبنة وسجق": "assets/images/menu/t019.webp",
    "صاج جبنة وتركى": "assets/images/menu/t020.webp",
    "شاورما دجاج": "assets/images/menu/t021.webp",
    "شاورما لحمة": "assets/images/menu/t022.webp",
    "فرايز": "assets/images/menu/t023.webp",
    "سمبوسك جبنة 3 حبات": "assets/images/menu/t024.webp",
    "سمبوسك لحمة 3 حبات": "assets/images/menu/t025.webp",
    "كبة 3 حبات": "assets/images/menu/t026.webp",
    "منقوشة زبدة وسكر قرفة": "assets/images/menu/t027.webp",
    "منقوشة نوتيلا": "assets/images/menu/t028.webp",
    "منقوشة بينت بتر ومربى": "assets/images/menu/t029.webp",
    "منقوشة نوتيلا مالدينس": "assets/images/menu/t030.webp",
    "ميني صفيحة بعلبكية": "assets/images/menu/t031.webp",
    "ميني بيتزا": "assets/images/menu/t032.webp",
    "ميني جبنة": "assets/images/menu/t033.webp",
    "ميني زعتر": "assets/images/menu/t034.webp",
    "ميني جبنة وهوت دوغ": "assets/images/menu/t035.webp",
    "بيتزا بيبيروني": "assets/images/menu/t036.webp",
    "بيتزا دجاج مع خضار": "assets/images/menu/t037.webp",
    "بيتزا تيتا هيت لوفزر": "assets/images/menu/t038.webp",
    "بيكد بيض وجبنة وبسطرمة": "assets/images/menu/t039.webp",
    "بيكد بيض وسجق": "assets/images/menu/t040.webp",
    "دوبلكس زعتر وجبنة": "assets/images/menu/t041.webp",
    "بيستو و حلوم": "assets/images/menu/t042.webp",
    "مياه": "assets/images/menu/t043.webp",
    "كوكاكولا": "assets/images/menu/t044.webp",
    "ليمون نعناع": "assets/images/menu/t045.webp",
    "رايب": "assets/images/menu/t046.webp",
    "برتقال": "assets/images/menu/t047.webp",
    "بطيخ نعناع": "assets/images/menu/t048.webp",
    "مانجا": "assets/images/menu/t049.webp",
    "ليمون نعناع تفاح اخضر": "assets/images/menu/t050.webp"
  };
  function normName(s) { return String(s || "").replace(/[\u064B-\u0652\u0670]/g, "").replace(/\s+/g, " ").trim(); }
  var REPO_NORM = {};
  Object.keys(REPO).forEach(function (k) { REPO_NORM[normName(k)] = REPO[k]; });


  function call(action, body) {
    var payload = JSON.stringify(Object.assign({ action: action }, body || {}));
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: payload,
      redirect: "follow",
      credentials: "omit",
      keepalive: true /* the order record must survive the page handing over to WhatsApp */
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || "server_error");
      return j.data;
    });
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE);
      if (!raw) return null;
      var c = JSON.parse(raw);
      if (!c || !c.menu || !c.menu.items || !c.menu.items.length) return null;
      if (Date.now() - (c.at || 0) > 24 * 3600 * 1000) return c.menu; /* stale: show it, then refresh */
      return c.menu;
    } catch (e) { return null; }
  }
  function writeCache(menu) {
    try { localStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), menu: menu })); } catch (e) {}
  }

  var cached = readCache();
  if (cached) MENU = cached;

  var chips = document.getElementById("chips");
  var grid = document.getElementById("menuGrid");
  var offersBox = document.getElementById("offers");
  var active = (MENU.cats[0] || FALLBACK.cats[0]).id;
  var catLabel = {};
  function labels() {
    catLabel = {};
    MENU.cats.forEach(function (c) { catLabel[c.id] = c.label; });
  }
  labels();

  function itemKey(it) { return it.id || ("n:" + it.n); }
  function money(n) { return Number(n).toLocaleString("ar-EG") + " ج.م"; }

  /* ---------- photos (served by the restaurant's own backend) ---------- */
  function paintPhoto(box, it) {
    if (!it.id || !it.img) return false;
    var url = PHOTOS[it.id + ":" + it.img];
    if (url) {
      var im = document.createElement("img");
      im.src = url; im.alt = it.n; im.decoding = "async";
      box.textContent = ""; box.appendChild(im);
      return true;
    }
    call("pubPhoto", { id: it.id, ref: it.img }).then(function (d) {
      if (!d || !d.data) return;
      PHOTOS[it.id + ":" + it.img] = d.data;
      paintPhoto(box, it);
    }).catch(function () {});
    return false;
  }

  /* ---------- render ---------- */
  function dishCard(it, i) {
    var card = document.createElement("article");
    card.className = "dish tilt reveal";
    card.innerHTML =
      '<div class="thumb"><span class="thumb-ph">صور الأصناف قريباً</span></div>' +
      '<div class="dish-top"><h3></h3><span class="price"></span></div>' +
      '<p class="dish-desc" hidden></p>' +
      '<div class="dish-foot"><span class="price-2"></span><button class="add" type="button">أضف <span aria-hidden="true">+</span></button></div>';
    card.querySelector("h3").textContent = it.n;
    card.querySelector(".price").textContent = it.p + " ج.م";
    card.querySelector(".price-2").textContent = it.p + " ج.م";
    /* وصف الصنف: يظهر بس لو المطعم كتب وصف حقيقي للصنف. مفيش نص من عندنا. */
    var desc = String(it.d || it.desc || "").trim();
    if (desc) {
      var dp = card.querySelector(".dish-desc");
      dp.textContent = desc;
      dp.hidden = false;
    }
    if (it.img) {
      var t = card.querySelector(".thumb");
      t.textContent = "";
      paintPhoto(t, it);
      if (it.ai) {
        var tag = document.createElement("span");
        tag.className = "ai-tag";
        tag.textContent = "صورة توضيحية";
        card.appendChild(tag);
      }
    } else {
      var rp = REPO_NORM[normName(it.n)];
      if (rp) {
        var tb = card.querySelector(".thumb");
        var ri = document.createElement("img");
        ri.src = rp; ri.alt = it.n; ri.loading = "lazy"; ri.decoding = "async";
        tb.textContent = "";
        tb.appendChild(ri);
      }
    }
    card.querySelector(".add").addEventListener("click", function (ev) { ev.stopPropagation(); addToCart(it); });
    card.addEventListener("click", function (ev) {
      if (ev.target.closest(".add")) return;
      openDish(it);
    });
    card.style.transitionDelay = Math.min(i, 6) * 30 + "ms";
    return card;
  }

  function renderChips() {
    chips.textContent = "";
    MENU.cats.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chip";
      b.type = "button";
      b.textContent = c.label;
      b.dataset.cat = c.id;
      b.setAttribute("aria-pressed", String(c.id === active));
      b.addEventListener("click", function () {
        active = c.id;
        Array.prototype.forEach.call(chips.children, function (el) {
          el.setAttribute("aria-pressed", String(el.dataset.cat === active));
        });
        render();
      });
      chips.appendChild(b);
    });
  }

  function renderOffers() {
    if (!offersBox) return;
    var list = MENU.items.filter(function (it) { return it.offer; });
    offersBox.textContent = "";
    offersBox.hidden = !list.length;
    if (!list.length) return;
    var h = document.createElement("h3");
    h.className = "offers-title";
    h.textContent = "العروض";
    offersBox.appendChild(h);
    var row = document.createElement("div");
    row.className = "offers-row";
    list.forEach(function (it, i) { row.appendChild(dishCard(it, i)); });
    offersBox.appendChild(row);
  }

  function render() {
    var frag = document.createDocumentFragment();
    var note = document.getElementById("imgNote");
    if (note) note.hidden = !MENU.items.some(function (x) { return !!x.img || !!REPO_NORM[normName(x.n)]; });
    var shown = 0;
    MENU.items.forEach(function (it, i) {
      if (it.c !== active) return;
      frag.appendChild(dishCard(it, i));
      shown++;
    });
    grid.textContent = "";
    grid.appendChild(frag);
    if (!shown) {
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "مفيش أصناف في القسم ده دلوقتي.";
      grid.appendChild(p);
    }
    observeReveal();
    attachTilt(grid);
  }

  function sortCats() {
    var rank = {};
    ORDER.forEach(function (id, i) { rank[id] = i; });
    MENU.cats = MENU.cats.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) {
      var ra = rank[a.c.id] === undefined ? ORDER.length + a.i : rank[a.c.id];
      var rb = rank[b.c.id] === undefined ? ORDER.length + b.i : rank[b.c.id];
      return ra - rb;
    }).map(function (x) { return x.c; });
  }

  function paintAll() {
    sortCats();
    labels();
    if (!MENU.cats.some(function (c) { return c.id === active; })) active = (MENU.cats[0] || { id: "zaatar" }).id;
    renderChips();
    renderOffers();
    render();
  }

  /* ---------- dish details ---------- */
  var dv = document.getElementById("dishView");
  var dvPhoto = document.getElementById("dvPhoto");
  var dvName = document.getElementById("dvName");
  var dvCat = document.getElementById("dvCat");
  var dvPrice = document.getElementById("dvPrice");
  var dvDesc = document.getElementById("dvDesc");
  var dvAdd = document.getElementById("dvAdd");
  var dvClose = document.getElementById("dvClose");
  var dvItem = null;

  function dishPhotoSrc(it) {
    if (it.img) return PHOTOS[it.id + ":" + it.img] || "";
    return REPO_NORM[normName(it.n)] || "";
  }

  function openDish(it) {
    if (!dv || !dvName) return;
    dvItem = it;
    dvName.textContent = it.n;
    dvCat.textContent = catLabel[it.c] || "";
    dvPrice.textContent = String(it.p);
    if (dvDesc) {
      var dd = String(it.d || it.desc || "").trim();
      dvDesc.textContent = dd;
      dvDesc.hidden = !dd;
    }
    var src = dishPhotoSrc(it);
    dvPhoto.textContent = "";
    if (src) {
      var im = document.createElement("img");
      im.src = src; im.alt = it.n; im.decoding = "async";
      dvPhoto.appendChild(im);
    }
    if (it.img && !src) {
      call("pubPhoto", { id: it.id, ref: it.img }).then(function (d) {
        if (d && d.data) { PHOTOS[it.id + ":" + it.img] = d.data; if (dvItem === it) openDish(it); }
      }).catch(function () {});
    }
    if (typeof dv.showModal === "function") { if (!dv.open) dv.showModal(); }
    else dv.setAttribute("open", "");
  }

  if (dvAdd) dvAdd.addEventListener("click", function () {
    if (dvItem) addToCart(dvItem);
    if (dv && dv.close) dv.close();
  });
  if (dvClose) dvClose.addEventListener("click", function () { if (dv.close) dv.close(); });
  if (dv) dv.addEventListener("click", function (ev) { if (ev.target === dv && dv.close) dv.close(); });

  /* ---------- cart ---------- */
  var KEY = "teta-cart-v2";
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { cart = {}; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function addToCart(it) {
    var k = itemKey(it);
    cart[k] = cart[k] || { id: it.id || "", n: it.n, p: it.p, q: 0 };
    cart[k].q += 1;
    save(); paintCart();
    /* adding opens the cart, so the order form is always one tap away */
    openCart();
  }
  function cartRows() {
    return Object.keys(cart).map(function (k) { return cart[k]; }).filter(function (r) { return r.q > 0; });
  }
  function cartTotal() {
    return cartRows().reduce(function (s, r) { return s + r.q * r.p; }, 0);
  }
  function paintCart() {
    var box = document.getElementById("cartItems");
    var count = 0, total = 0, rows = [];
    Object.keys(cart).forEach(function (k) {
      var r = cart[k];
      if (!r.q) return;
      count += r.q; total += r.q * r.p;
      var d = document.createElement("div");
      d.className = "ci";
      d.innerHTML = '<span></span><span class="q"><button type="button" data-a="minus">−</button><b></b><button type="button" data-a="plus">+</button></span>';
      d.firstChild.textContent = r.n + " · " + r.p + " ج.م";
      d.querySelector("b").textContent = r.q;
      d.querySelector('[data-a="plus"]').addEventListener("click", function () { r.q += 1; save(); paintCart(); });
      d.querySelector('[data-a="minus"]').addEventListener("click", function () { r.q -= 1; if (r.q <= 0) delete cart[k]; save(); paintCart(); });
      rows.push(d);
    });
    box.textContent = "";
    if (!rows.length) {
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "السلة فاضية. اختار من المنيو.";
      box.appendChild(p);
    } else {
      rows.forEach(function (d) { box.appendChild(d); });
    }
    document.getElementById("cartCount").textContent = String(count);
    document.getElementById("cartTotal").textContent = String(total);
    var bar = document.getElementById("cartBar");
    if (bar) {
      document.getElementById("barCount").textContent = String(count);
      document.getElementById("barTotal").textContent = String(total);
      bar.classList.toggle("is-empty", !count);
    }
  }

  var drawer = document.getElementById("drawer");
  var scrim = document.getElementById("scrim");
  var lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawer.removeAttribute("inert");
    scrim.hidden = false;
    document.getElementById("closeCart").focus();
  }
  function closeCart() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    scrim.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("open")) closeCart();
  });
  document.getElementById("cartBtn").addEventListener("click", openCart);
  var barBtn = document.getElementById("cartBarBtn");
  if (barBtn) barBtn.addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);

  /* ---------- WhatsApp order ---------- */
  function uid() {
    var a = new Uint8Array(9); crypto.getRandomValues(a);
    return "w-" + Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }

  function idForName(n) {
    var hit = MENU.items.filter(function (it) { return it.id && it.n === n; })[0];
    return hit ? hit.id : "";
  }


  /* ---------- delivery pin ---------- */
  var REST = { lat: 26.154924, lon: 32.7168149 }; /* بيت تيتا — من خرائط جوجل */
  var pin = null, pinMap = null, pinMarker = null, pinChoice = null;
  var pinIcon = null;

  function setPin(lat, lon) {
    pinChoice = { lat: lat, lon: lon };
    var use = document.getElementById("pinUse");
    if (use) use.disabled = false;
    if (!pinMap) return;
    if (!pinIcon && window.L) {
      pinIcon = window.L.divIcon({ className: "pin-dot", html: "", iconSize: [20, 20] });
    }
    if (pinMarker) pinMarker.setLatLng([lat, lon]);
    else {
      pinMarker = window.L.marker([lat, lon], { icon: pinIcon, draggable: true }).addTo(pinMap);
      pinMarker.on("dragend", function () {
        var p = pinMarker.getLatLng();
        pinChoice = { lat: p.lat, lon: p.lng };
      });
    }
  }

  function openPin() {
    var dlg = document.getElementById("pinView");
    if (!dlg) return;
    if (!pinMap && window.L) {
      pinMap = window.L.map("pinMap", { center: [REST.lat, REST.lon], zoom: 16 });
      window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(pinMap);
      pinMap.on("click", function (e) { setPin(e.latlng.lat, e.latlng.lng); });
      if (pin) setPin(pin.lat, pin.lon);
    }
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    setTimeout(function () { if (pinMap) pinMap.invalidateSize(); }, 140);
  }

  var pinBtn = document.getElementById("pinBtn");
  if (pinBtn) pinBtn.addEventListener("click", openPin);
  var pinClose = document.getElementById("pinClose");
  if (pinClose) pinClose.addEventListener("click", function () {
    var dlg = document.getElementById("pinView");
    if (dlg && dlg.close) dlg.close();
  });
  var pinUse = document.getElementById("pinUse");
  if (pinUse) pinUse.addEventListener("click", function () {
    if (!pinChoice) return;
    pin = pinChoice;
    var st = document.getElementById("pinState");
    if (st) st.textContent = "تم تحديد الموقع ✓ (" + pin.lat.toFixed(5) + ", " + pin.lon.toFixed(5) + ")";
    var dlg = document.getElementById("pinView");
    if (dlg && dlg.close) dlg.close();
    refreshSend();
  });
  var pinHere = document.getElementById("pinHere");
  if (pinHere) pinHere.addEventListener("click", function () {
    if (!navigator.geolocation) return;
    pinHere.disabled = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      pinHere.disabled = false;
      setPin(pos.coords.latitude, pos.coords.longitude);
      if (pinMap) pinMap.setView([pos.coords.latitude, pos.coords.longitude], 17);
    }, function () { pinHere.disabled = false; }, { enableHighAccuracy: true, timeout: 8000 });
  });

  var sendBtn = document.getElementById("waSend");
  var nameIn = document.getElementById("coName");
  var phoneIn = document.getElementById("coPhone");
  var addrIn = document.getElementById("coAddr");
  var hint = document.getElementById("coHint");

  function phoneOk(v) { return /^[0-9+\s-]{5,20}$/.test(String(v || "").trim()); }

  function refreshSend() {
    if (!sendBtn) return;
    var rows = cartRows();
    var ok = rows.length > 0 && phoneOk(phoneIn.value);
    sendBtn.disabled = !ok;
    sendBtn.classList.toggle("is-off", !ok);
    if (hint) {
      hint.textContent = !rows.length ? "اختار صنف الأول." :
        !phoneOk(phoneIn.value) ? "اكتب رقم تليفون صحيح عشان المطعم يتواصل معاك." : "";
    }
  }
  if (phoneIn) phoneIn.addEventListener("input", refreshSend);

  if (sendBtn) sendBtn.addEventListener("click", function () {
    var rows = cartRows();
    if (!rows.length || !phoneOk(phoneIn.value)) { refreshSend(); return; }
    var name = String(nameIn.value || "").trim().slice(0, 60);
    var phone = String(phoneIn.value || "").trim();
    var landmark = String(addrIn.value || "").trim().slice(0, 200);
    /* The pin is what the cashier navigates by; the landmark line stays for the building. */
    var address = landmark;
    if (pin) {
      var link = "https://maps.google.com/?q=" + pin.lat.toFixed(6) + "," + pin.lon.toFixed(6);
      address = landmark ? landmark + " · " + link : link;
    }
    var lines = rows.map(function (r) { return { id: r.id || idForName(r.n), q: r.q }; })
                    .filter(function (l) { return l.id; });
    if (!lines.length) {
      if (hint) hint.textContent = "الصنف مش متاح دلوقتي. حدّث الصفحة وجرّب تاني.";
      return;
    }
    sendBtn.disabled = true;
    if (hint) hint.textContent = "بنسجل طلبك...";
    /* الأحداثيات بتروح مع الطلب جوه لينك الخريطة: السيرفر بيرفض lat و lon مع بعض دلوقتي */
    var payload = { uid: uid(), lines: lines, name: name, phone: phone, address: address, note: "طلب من الموقع" };
    call("webOrder", payload).then(function (d) {
      var no = d && d.order && d.order.no;
      cart = {}; save(); paintCart();
      if (hint) hint.textContent = "";
      var ok = document.getElementById("orderOk");
      var noEl = document.getElementById("orderNo");
      if (noEl) noEl.textContent = no ? "#" + no : "";
      if (ok) ok.hidden = false;
      var drawer = document.getElementById("drawer");
      if (drawer) drawer.classList.add("done");
    }).catch(function () {
      sendBtn.disabled = false;
      refreshSend();
      if (hint) hint.textContent = "مش قادرين نسجل طلبك دلوقتي. جرّب تاني بعد شوية.";
    });
  });

  var okClose = document.getElementById("orderOkClose");
  if (okClose) okClose.addEventListener("click", function () {
    var ok = document.getElementById("orderOk");
    var drawer = document.getElementById("drawer");
    if (ok) ok.hidden = true;
    if (drawer) drawer.classList.remove("done");
    closeCart();
    if (nameIn) nameIn.value = "";
    if (phoneIn) phoneIn.value = "";
    if (addrIn) addrIn.value = "";
    pin = null;
    var st = document.getElementById("pinState");
    if (st) st.textContent = "لسه محددتش موقع";
    refreshSend();
  });

  /* ---------- motion ---------- */
  var io = null;
  function observeReveal() {
    if (!("IntersectionObserver" in window) || reduce) {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { el.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) { el.classList.add("in"); return; }
      io.observe(el);
    });
  }

  function attachTilt(root) {
    if (reduce || !window.matchMedia("(hover: hover)").matches) return;
    Array.prototype.forEach.call(root.querySelectorAll(".tilt"), function (el) {
      if (el.dataset.tilt === "1") return;
      el.dataset.tilt = "1";
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "rotateX(" + (-py * 10).toFixed(2) + "deg) rotateY(" + (px * 12).toFixed(2) + "deg) translateY(-3px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  var topbar = document.getElementById("topbar");
  var stage = document.getElementById("stage");
  var hero = document.getElementById("hero");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      topbar.classList.toggle("is-stuck", window.scrollY > 8);
      if (!reduce && stage && hero && window.scrollY < 700) {
        stage.style.translate = "0 " + Math.min(window.scrollY * 0.18, 60).toFixed(1) + "px";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  document.getElementById("year").textContent = String(new Date().getFullYear());

  Array.prototype.forEach.call(document.querySelectorAll(".card-feat, .about-txt, .visit-card"), function (el) {
    el.classList.add("reveal");
  });

  setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) { el.classList.add("in"); });
  }, 2500);

  paintAll();
  paintCart();
  refreshSend();
  observeReveal();
  attachTilt(document);

  /* live menu: cached first paint above, then the restaurant's current menu */
  call("pubMenu").then(function (d) {
    var m = d && d.menu;
    if (!m || !m.items || !m.items.length) return;
    MENU = { cats: m.cats || [], items: m.items || [] };
    writeCache(MENU);
    paintAll();
    paintCart();
    refreshSend();
  }).catch(function () {});
})();
