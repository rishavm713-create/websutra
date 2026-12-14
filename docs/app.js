/* WebSutra v3. Hand-written, no libraries. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hover = window.matchMedia("(hover: hover)");
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth = function (a, b, v) { return ease((v - a) / (b - a)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- nav ---------------- */
  var nav = document.querySelector(".nav");
  function onNav() { nav.classList.toggle("is-solid", window.scrollY > 40); }

  /* ---------------- hero: the forge (CSS 3D build stack) ---------------- */
  var THEMES = [
    { k: "clay", s: "A site for my pottery studio. Calm, warm, a booking button.", cap: "local business",
      brand: "Kiln & Clay", h: "Hand-built pots, slow evenings.", p: "Small wheel and hand-building classes for beginners.", btn: "Book a class", c: ["Wheel basics", "Hand-building", "Glaze night"], l: ["Classes", "Visit", "About"] },
    { k: "mono", s: "A portfolio for a documentary photographer, mostly black and white.", cap: "portfolio",
      brand: "Field Notes", h: "Field notes", p: "Long stories from small places, told in black and white.", btn: "See the stories", c: ["Salt", "Night shift", "Harbour"], l: ["Stories", "Prints", "Contact"] },
    { k: "run", s: "A landing page for a running app with one download button.", cap: "app landing page",
      brand: "Stride", h: "Every run, mapped in one tap.", p: "Start, run, stop. Your route draws itself.", btn: "Get the app", c: ["Start", "Run", "Share"], l: ["How it works", "Help"] },
    { k: "thali", s: "A menu and table booking page for a small family restaurant.", cap: "restaurant",
      brand: "Thali House", h: "Sunday thali, every day.", p: "Home cooking from the south, served on one plate.", btn: "Book a table", c: ["Sambar", "Avial", "Payasam"], l: ["Menu", "Find us"] }
  ];
  var forge = $("forge"), tilt = $("forgeTilt"), promptEl = $("promptText");
  var fx = { brand: $("fBrand"), h: $("fH"), p: $("fP"), btn: $("fBtn"), c1: $("fC1"), c2: $("fC2"), c3: $("fC3"), cap: $("forgeCap") };
  var ti = 0, timers = [], heroOn = true, cycling = false;
  function applyTheme(t) {
    forge.setAttribute("data-theme", t.k);
    fx.brand.textContent = t.brand; fx.h.textContent = t.h; fx.p.textContent = t.p; fx.btn.textContent = t.btn;
    fx.c1.textContent = t.c[0]; fx.c2.textContent = t.c[1]; fx.c3.textContent = t.c[2];
    fx.cap.textContent = "Design example · " + t.cap;
    $("fLinks").innerHTML = ""; t.l.forEach(function (x) { var sp = document.createElement("span"); sp.textContent = x; $("fLinks").appendChild(sp); });
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function typeIt(str, ms) {
    var n = 0, step = ms / str.length;
    promptEl.textContent = "";
    (function tick() { n++; promptEl.textContent = str.slice(0, n); if (n < str.length) later(tick, step); })();
  }
  function cycle() {
    var t = THEMES[ti];
    forge.setAttribute("data-phase", "type");
    applyTheme(t);
    typeIt(t.s, 1100);
    later(function () { forge.setAttribute("data-phase", "build"); }, 1250);
    later(function () { forge.setAttribute("data-phase", "flat"); }, 4900);
    later(function () { forge.setAttribute("data-phase", "out"); }, 9800);
    later(function () { ti = (ti + 1) % THEMES.length; if (cycling) cycle(); }, 10500);
  }
  function startHero() {
    if (reduce.matches) { stopHero(); applyTheme(THEMES[0]); promptEl.textContent = THEMES[0].s; forge.setAttribute("data-phase", "flat"); return; }
    if (cycling || !heroOn || document.hidden) return;
    cycling = true; cycle();
  }
  function stopHero() { cycling = false; timers.forEach(clearTimeout); timers = []; }
  new IntersectionObserver(function (e) {
    heroOn = e[0].isIntersecting;
    if (heroOn) startHero(); else { stopHero(); forge.setAttribute("data-phase", "flat"); }
  }).observe(forge);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopHero(); else startHero(); });
  if (reduce.addEventListener) reduce.addEventListener("change", function () { stopHero(); startHero(); });
  if (hover.matches) {
    window.addEventListener("pointermove", function (e) {
      if (reduce.matches) return;
      var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
      tilt.style.setProperty("--px", (x * 14).toFixed(2) + "deg");
      tilt.style.setProperty("--py", (-y * 10).toFixed(2) + "deg");
    }, { passive: true });
  }

  /* ---------------- build: pinned CSS 3D assembly ---------------- */
  var build = $("build"), stack = $("stack");
  var layers = stack.querySelectorAll(".layer");
  var stages = document.querySelectorAll(".stage");
  var dots = document.querySelectorAll(".rail-dot");
  var Z_SLOT = [4.6, 0, 1, 2, 3, 5];
  var SPAN = 6.15;
  var bTop = 0, bLen = 1, curStage = -1;
  function layoutBuild() {
    var r = build.getBoundingClientRect();
    bTop = r.top + window.scrollY; bLen = Math.max(1, r.height - window.innerHeight);
  }
  function setVar(el, k, v) { el.style.setProperty(k, v); }
  function renderBuild() {
    var p = clamp((window.scrollY - bTop) / bLen, 0, 1);
    var s = p * SPAN;
    var tl = smooth(.4, 1.1, s) * (1 - smooth(4.6, 5.4, s));
    var explode = 1 - smooth(4.6, 5.4, s);
    var narrow = window.innerWidth < 900;
    setVar(stack, "--rx", lerp(14, 54, tl).toFixed(2) + "deg");
    setVar(stack, "--rz", lerp(-4, -30, tl).toFixed(2) + "deg");
    setVar(stack, "--sc", lerp(narrow ? .94 : .98, narrow ? .8 : .84, tl).toFixed(3));
    setVar(stack, "--ty", (tl * (narrow ? 30 : 80)).toFixed(1) + "px");
    var gap = (narrow ? 28 : 48) * explode;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i], idx = +L.getAttribute("data-l");
      var arrive = idx === 0 ? 1 : ease((s - idx + .4) / .55);
      var z = Z_SLOT[idx] * gap + (1 - arrive) * 700, o = arrive;
      if (idx === 0) { z = 4.6 * gap + smooth(.9, 1.6, s) * 90; o = 1 - smooth(1, 1.7, s); }
      if (idx === 4) o *= 1 - smooth(5.1, 5.6, s);
      if (idx === 5) z = 5 * gap + (1 - arrive) * 500 + 30;
      setVar(L, "--lz", z.toFixed(1) + "px");
      setVar(L, "--ly", ((1 - arrive) * -140).toFixed(1) + "px");
      setVar(L, "--lo", clamp(o, 0, 1).toFixed(3));
      setVar(L, "--edge", (.3 * explode).toFixed(3));
    }
    setVar(stack, "--bl", (.9 * explode).toFixed(3));
    setVar(stack, "--keyo", explode.toFixed(3));
    var st = Math.min(5, Math.floor(s));
    if (st !== curStage) {
      curStage = st;
      for (var j = 0; j < stages.length; j++) {
        stages[j].classList.toggle("is-on", j === st);
        dots[j].classList.toggle("is-on", j <= st);
        if (j === st) dots[j].setAttribute("aria-current", "step"); else dots[j].removeAttribute("aria-current");
      }
    }
  }
  dots.forEach(function (d) {
    d.addEventListener("click", function () {
      var i = +d.getAttribute("data-go");
      window.scrollTo({ top: bTop + (i + .5) / SPAN * bLen, behavior: reduce.matches ? "auto" : "smooth" });
    });
  });

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onNav(); renderBuild(); });
  }, { passive: true });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { layoutBuild(); renderBuild(); }, 120); });
  window.addEventListener("load", function () { layoutBuild(); renderBuild(); });
  layoutBuild(); renderBuild(); onNav();

  /* ---------------- examples: pointer tilt ---------------- */
  if (hover.matches) {
    document.querySelectorAll(".ex-frame").forEach(function (f) {
      f.addEventListener("pointermove", function (e) {
        if (reduce.matches) return;
        var r = f.getBoundingClientRect();
        f.style.setProperty("--ex", (((e.clientX - r.left) / r.width - .5) * 8).toFixed(2) + "deg");
        f.style.setProperty("--ey", (-((e.clientY - r.top) / r.height - .5) * 6).toFixed(2) + "deg");
      });
      f.addEventListener("pointerleave", function () { f.style.setProperty("--ex", "0deg"); f.style.setProperty("--ey", "0deg"); });
    });
  }

  /* ---------------- truth switch ---------------- */
  var card = $("truthCard"), sw = $("truthSwitch"), note = $("truthNote");
  card.querySelectorAll(".real").forEach(function (r) { r.textContent = "[PLACEHOLDER: " + r.getAttribute("data-ph") + "]"; });
  function setTruth(on) {
    sw.setAttribute("aria-checked", on ? "true" : "false");
    card.setAttribute("data-mode", on ? "true" : "draft");
    note.textContent = on ? "Three gaps, marked for you and listed in the hand-over. Nothing invented." : "Draft: three claims nobody gave it.";
  }
  sw.addEventListener("click", function () { setTruth(sw.getAttribute("aria-checked") !== "true"); });
  $("switchLbl").addEventListener("click", function () { sw.click(); });
  var flipped = false;
  new IntersectionObserver(function (e, ob) {
    if (e[0].isIntersecting && !flipped) { flipped = true; ob.disconnect(); setTimeout(function () { if (sw.getAttribute("aria-checked") !== "true") setTruth(true); }, 1400); }
  }, { threshold: .6 }).observe(card);

  /* ---------------- after: request palette ---------------- */
  var input = $("palInput"), outEl = $("palOut");
  var items = Array.prototype.slice.call(document.querySelectorAll("#palList li"));
  items.forEach(function (li, i) { li.id = "opt" + i; });
  function visible() { return items.filter(function (li) { return !li.hidden; }); }
  function choose(li) {
    items.forEach(function (x) { x.setAttribute("aria-selected", x === li ? "true" : "false"); });
    if (li) { outEl.textContent = li.getAttribute("data-a"); input.setAttribute("aria-activedescendant", li.id); }
    else { outEl.textContent = "Nothing matches yet. Ask in your own words; it changes only what you asked for."; input.removeAttribute("aria-activedescendant"); }
  }
  input.addEventListener("input", function () {
    var q = input.value.trim().toLowerCase();
    items.forEach(function (li) {
      var hay = (li.textContent + " " + li.getAttribute("data-a")).toLowerCase();
      li.hidden = !!q && !q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    });
    choose(visible()[0]);
  });
  input.addEventListener("keydown", function (e) {
    var v = visible(); if (!v.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      var cur = v.indexOf(items.filter(function (x) { return x.getAttribute("aria-selected") === "true"; })[0]);
      choose(v[(Math.max(cur, 0) + (e.key === "ArrowDown" ? 1 : -1) + v.length) % v.length]);
    } else if (e.key === "Enter") e.preventDefault();
  });
  items.forEach(function (li) {
    li.addEventListener("click", function () { choose(li); });
    li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") choose(li); });
  });
  choose(items[0]);

  /* ---------------- reveals ---------------- */
  if (!reduce.matches && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".ex-head, .ex, .rules-head, .truth, .after-head, .palette, .buy h2").forEach(function (el) { el.classList.add("rv"); io.observe(el); });
  }
  var lawIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("in", e.isIntersecting); }); }, { rootMargin: "-44% 0px -44% 0px" });
  document.querySelectorAll(".laws li").forEach(function (li) { lawIO.observe(li); });
})();
