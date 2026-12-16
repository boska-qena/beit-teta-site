/* Beit Teta — menu, cart and motion. No dependencies. */
(function () {
  "use strict";

  var CATS = [
    { id: "zaatar", label: "منقوشة زعتر" },
    { id: "cheese", label: "منقوشة جبنة" },
    { id: "labneh", label: "منقوشة لبنة" },
    { id: "meat", label: "منقوشة لحمة" },
    { id: "saj", label: "صاج" },
    { id: "shawarma", label: "شاورما" },
    { id: "fried", label: "مقرمشات مقليّة" },
    { id: "sweet", label: "حلا تيتا" },
    { id: "mini", label: "ميني بايتس" },
    { id: "pizza", label: "بيتزا" },
    { id: "specials", label: "سيبشالتس بيت تيتا" },
    { id: "drinks", label: "مشروبات" }
  ];

  // أسماء وأسعار منقولة حرفياً من منيو بيت تيتا الرسمي (صفحة 01 و 02).
  var ITEMS = [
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

    { c: "sweet", n: "منقوشة زبدة وسكر قرفة", p: 80 },
    { c: "sweet", n: "منقوشة نوتيلا", p: 125 },
    { c: "sweet", n: "منقوشة بينت بتر ومربى", p: 110 },
    { c: "sweet", n: "منقوشة نوتيلا مالدينس", p: 190 },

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
  ];

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Dish photos are wired by the exact Arabic dish name, so a real photo the
  // restaurant supplies later always wins over anything generated.
  var IMG = {};
  ITEMS.forEach(function (it) {
    if (IMG[it.n]) { it.img = IMG[it.n]; it.imgSource = "illustrative"; }
  });

  var catLabel = {};
  CATS.forEach(function (c) { catLabel[c.id] = c.label; });

  /* ---------- optional public catalog feed (staging, off by default) ----------
     The printed menu above is the source of truth. The feed may only decorate a
     dish that is already on it: a photo for that dish, and an "offer" flag that
     lifts it into the العروض section. It can never add, rename, remove or reprice
     a dish. Anything it cannot verify is ignored, and if it does not answer in
     time the site behaves exactly as it does today. */
  var FEED_URL = null;                 // switched on only after the contract is agreed
  var FEED_TIMEOUT_MS = 2500;
  var FEED_ALLOWED_HOSTS = [];         // no remote hosts approved yet
  var offers = {};
  var feedState = "off";               // off | loading | ok | empty | unavailable

  function isSafeImageUrl(u) {
    if (typeof u !== "string" || !/^https:\/\//i.test(u)) return false;
    if (FEED_ALLOWED_HOSTS.length === 0) return false;
    try {
      return FEED_ALLOWED_HOSTS.indexOf(new URL(u).host) > -1;
    } catch (e) {
      return false;
    }
  }

  function applyFeed(data) {
    if (!data || !Array.isArray(data.items)) return 0;
    var byName = {};
    ITEMS.forEach(function (it) { byName[it.n] = it; });
    var applied = 0;
    data.items.forEach(function (row) {
      if (!row || typeof row.name !== "string") return;
      var it = byName[row.name];
      if (!it) return;                       // unknown dish: ignored, never created
      if (row.offer === true && !offers[it.n]) { offers[it.n] = true; applied += 1; }
      if (isSafeImageUrl(row.image)) { it.img = row.image; it.imgSource = "manager"; applied += 1; }
    });
    return applied;
  }

  function loadFeed() {
    if (!FEED_URL) return;
    feedState = "loading";
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, FEED_TIMEOUT_MS);
    fetch(FEED_URL, {
      credentials: "omit",
      cache: "no-store",
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(function (data) {
        var applied = applyFeed(data);
        feedState = applied > 0 ? "ok" : "empty";
        buildChips();
        if (applied > 0) render();
      })
      .catch(function () {
        // Network down, timeout, bad JSON, wrong shape: keep the official menu.
        feedState = "unavailable";
      })
      .then(function () { clearTimeout(timer); });
  }

  /* ---------- menu render ---------- */
  var chips = document.getElementById("chips");
  var grid = document.getElementById("menuGrid");
  var active = CATS[0].id;

  function makeChip(id, label) {
    var b = document.createElement("button");
    b.className = "chip";
    b.type = "button";
    b.textContent = label;
    b.dataset.cat = id;
    b.setAttribute("aria-pressed", String(id === active));
    b.addEventListener("click", function () {
      active = id;
      Array.prototype.forEach.call(chips.children, function (el) {
        el.setAttribute("aria-pressed", String(el.dataset.cat === active));
      });
      render();
    });
    return b;
  }

  function buildChips() {
    var hasOffers = Object.keys(offers).length > 0;
    chips.textContent = "";
    if (hasOffers) chips.appendChild(makeChip("offers", "العروض"));
    CATS.forEach(function (c) { chips.appendChild(makeChip(c.id, c.label)); });
    if (hasOffers && active !== "offers" && !CATS.some(function (c) { return c.id === active; })) {
      active = "offers";
    }
  }

  buildChips();

  loadFeed();

  function render() {
    var frag = document.createDocumentFragment();
    var note = document.getElementById("imgNote");
    if (note) note.hidden = !ITEMS.some(function (x) { return x.imgSource === "illustrative"; });
    ITEMS.forEach(function (it, i) {
      if (active === "offers" ? !offers[it.n] : it.c !== active) return;
      var card = document.createElement("article");
      card.className = "dish tilt reveal";
      card.innerHTML =
        '<div class="dish-top"><h3></h3><span class="price"></span></div>' +
        '<p class="cat"></p>' +
        '<div class="thumb">صور الأصناف قريباً</div>' +
        '<button class="add" type="button">أضف للسلة</button>';
      card.querySelector("h3").textContent = it.n;
      card.querySelector(".price").textContent = it.p + " ج.م";
      card.querySelector(".cat").textContent =
        (offers[it.n] ? "عرض · " : "") + catLabel[it.c];
      if (it.img) {
        var t = card.querySelector(".thumb");
        var img = document.createElement("img");
        img.src = it.img;
        img.alt = it.n;
        img.loading = "lazy";
        img.decoding = "async";
        t.textContent = "";
        t.appendChild(img);
      }
      card.querySelector(".add").addEventListener("click", function () { addToCart(it); });
      card.style.transitionDelay = Math.min(i, 6) * 30 + "ms";
      frag.appendChild(card);
    });
    grid.textContent = "";
    grid.appendChild(frag);
    observeReveal();
    attachTilt(grid);
  }

  /* ---------- cart ---------- */
  var KEY = "teta-cart-v1";
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { cart = {}; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function addToCart(it) {
    cart[it.n] = cart[it.n] || { n: it.n, p: it.p, q: 0 };
    cart[it.n].q += 1;
    save(); paintCart(); openCart();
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
      p.textContent = "السلة فاضية — اختار من المنيو.";
      box.appendChild(p);
    } else {
      rows.forEach(function (d) { box.appendChild(d); });
    }
    document.getElementById("cartCount").textContent = String(count);
    document.getElementById("cartTotal").textContent = String(total);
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
  document.getElementById("closeCart").addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);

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
      // anything already at or above the fold must not wait for the observer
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

  // reveal the static blocks
  Array.prototype.forEach.call(document.querySelectorAll(".card-feat, .about-txt, .visit-card"), function (el) {
    el.classList.add("reveal");
  });

  // failsafe: never leave content invisible if an observer callback is missed
  setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) { el.classList.add("in"); });
  }, 2500);

  render();
  paintCart();
  observeReveal();
  attachTilt(document);
})();
