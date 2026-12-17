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
  var IMG = {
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
  ITEMS.forEach(function (it) { if (IMG[it.n]) it.img = IMG[it.n]; });

  var catLabel = {};
  CATS.forEach(function (c) { catLabel[c.id] = c.label; });

  /* ---------- menu render ---------- */
  var chips = document.getElementById("chips");
  var grid = document.getElementById("menuGrid");
  var active = CATS[0].id;

  CATS.forEach(function (c) {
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

  function render() {
    var frag = document.createDocumentFragment();
    var note = document.getElementById("imgNote");
    if (note) note.hidden = !ITEMS.some(function (x) { return !!x.img; });
    ITEMS.forEach(function (it, i) {
      if (it.c !== active) return;
      var card = document.createElement("article");
      card.className = "dish tilt reveal";
      card.innerHTML =
        '<div class="dish-top"><h3></h3><span class="price"></span></div>' +
        '<p class="cat"></p>' +
        '<div class="thumb">صور الأصناف قريباً</div>' +
        '<button class="add" type="button">أضف للسلة</button>';
      card.querySelector("h3").textContent = it.n;
      card.querySelector(".price").textContent = it.p + " ج.م";
      card.querySelector(".cat").textContent = catLabel[it.c];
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
