/* WebSutra page: reveals, scroll strike-through, step board, film, and a real 3D page (three.js, MIT).
   No WebGL, or reduced motion: the CSS page in the hero stays. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rises = [].slice.call(document.querySelectorAll(".rise"));
  if (!("IntersectionObserver" in window) || reduce) rises.forEach(function (e) { e.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    rises.forEach(function (e) { io.observe(e); });
  }

  /* strike-through lines follow the scroll */
  var tells = [].slice.call(document.querySelectorAll("#tells li span"));
  function strike() {
    var h = innerHeight;
    tells.forEach(function (s) {
      var r = s.getBoundingClientRect(), t = (h * 0.82 - r.top) / (h * 0.3);
      s.style.setProperty("--k", Math.max(0, Math.min(1, t)) * 100 + "%");
    });
  }

  /* the sticky board follows the step in view */
  var steps = [].slice.call(document.querySelectorAll(".step")), board = document.getElementById("board"), stat = document.getElementById("bstat");
  var words = ["Asking", "Locking the look", "Writing", "Building", "Waiting for your yes"];
  function how() {
    var mid = innerHeight * 0.5, best = 0, d = 1e9;
    steps.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), c = Math.abs(r.top + r.height / 2 - mid);
      if (r.top < innerHeight && r.bottom > 0 && c < d) { d = c; best = i; }
    });
    var first = steps[0].getBoundingClientRect().top > innerHeight * 0.7;
    var n = first ? 1 : best + 1;
    steps.forEach(function (s, i) { s.classList.toggle("on", i === n - 1); });
    board.dataset.s = n; stat.textContent = words[n - 1];
  }
  if (!reduce) { board.dataset.s = 1; stat.textContent = words[0]; }
  else steps.forEach(function (s) { s.classList.add("on"); });

  /* smooth scroll (Lenis, MIT); off when the visitor asks for reduced motion */
  if (!reduce && window.Lenis) {
    var ls = new Lenis({ anchors: true, lerp: 0.12 });
    (function r(t) { ls.raf(t); requestAnimationFrame(r); })(performance.now());
    ls.on("scroll", function () { onScroll(); });
  }

  var tick = false;
  function onScroll() { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; if (!reduce) { strike(); how(); } }); }
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
  if (!reduce) onScroll();

  /* film: play muted while on screen, pause when away; never auto-play with reduced motion */
  var vid = document.getElementById("vid");
  if (vid && "IntersectionObserver" in window && !reduce) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { vid.play().catch(function () {}); } else vid.pause(); });
    }, { threshold: 0.5 }).observe(vid);
  }

  /* 3D hero */
  var stage = document.getElementById("stage");
  if (!stage) return;
  /* three.js (600 KB) loads after the page is painted, so the first screen is fast */
  function load() { var t = document.createElement("script"); t.src = "assets/vendor/three.min.js"; t.onload = init3d; document.head.appendChild(t); }
  if (document.readyState === "complete") setTimeout(load, 200); else addEventListener("load", function () { setTimeout(load, 200); });
  function init3d() {
  if (!window.THREE) return;
  var T = THREE, renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  var cv = renderer.domElement; cv.setAttribute("aria-hidden", "true"); stage.appendChild(cv); stage.classList.add("gl");
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 60); cam.position.set(0, 0, 11);
  var group = new T.Group(); scene.add(group);
  var INK = 0x16120e, CARD = 0xfbf8f1, LINE = 0xd9d0bf, SAND = 0xefe7d6, ACC = 0xe5401a;
  var W = 4.4, H = 3.4; /* page size */
  var parts = [];
  function box(x, y, w, h, color, z, edge, round) { /* x,y from top-left in page units */
    var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: color, transparent: true }));
    var g = new T.Group(); g.add(m);
    if (edge) { var l = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(w, h)), new T.LineBasicMaterial({ color: INK })); l.position.z = 0.002; g.add(l); }
    var home = new T.Vector3(x + w / 2 - W / 2, H / 2 - (y + h / 2), z);
    g.position.copy(home); group.add(g);
    var i = parts.length, a = (i * 2.399) % 6.283;
    parts.push({ g: g, home: home, from: new T.Vector3(Math.cos(a) * 5, Math.sin(a * 1.3) * 3.2, 2 + (i % 4)), rot: ((i % 5) - 2) * 0.7, delay: i * 0.06 });
    return g;
  }
  /* shadow slab and the page card */
  var slab = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ color: INK })); slab.position.set(0.14, -0.14, -0.06); group.add(slab);
  box(0, 0, W, H, CARD, 0, true);
  box(0.3, 0.28, 0.9, 0.18, INK, 0.12);  /* logo */
  box(2.1, 0.3, 1.9, 0.12, LINE, 0.12);  /* nav */
  box(0.3, 0.95, 2.5, 0.34, INK, 0.2);   /* headline */
  box(0.3, 1.38, 1.8, 0.34, INK, 0.24);
  box(0.3, 1.88, 2.1, 0.1, LINE, 0.16);  /* text */
  box(0.3, 2.06, 1.7, 0.1, LINE, 0.16);
  box(0.3, 2.34, 1.0, 0.34, ACC, 0.3, true); /* button */
  box(3.0, 0.9, 1.1, 1.5, SAND, 0.32, true); /* picture */
  var sun = new T.Mesh(new T.CircleGeometry(0.26, 32), new T.MeshBasicMaterial({ color: ACC })); sun.position.set(0, 0.35, 0.01); parts[parts.length - 1].g.add(sun);
  [0.3, 1.64, 2.98].forEach(function (x, k) { box(x, 2.82, 1.12, 0.38, SAND, 0.18 + k * 0.03, true); });
  box(0, 3.3, W, 0.1, INK, 0.1);

  function size() { var w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < 1.15 ? 12.4 : 11; cam.updateProjectionMatrix(); }
  size(); addEventListener("resize", size);
  var tx = 0, ty = 0, cx = 0, cy = 0, t0 = performance.now(), vis = true, scrollP = 0;
  stage.addEventListener("pointermove", function (e) { var r = stage.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 0.5; ty = ((e.clientY - r.top) / r.height - 0.5) * 0.35; });
  stage.addEventListener("pointerleave", function () { tx = ty = 0; });
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis && !reduce) loop(); }, { threshold: 0 }).observe(stage);
  function ease(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); }
  function frame(now) {
    var t = reduce ? 4 : (now - t0) / 1000 - 0.25;
    scrollP = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.9)));
    parts.forEach(function (p) {
      var k = ease((t - p.delay) / 1.3), s = scrollP * (0.4 + p.home.z * 2.2);
      p.g.position.set(p.from.x + (p.home.x - p.from.x) * k, p.from.y + (p.home.y - p.from.y) * k, p.from.z + (p.home.z - p.from.z) * k + s);
      p.g.rotation.z = p.rot * (1 - k);
      p.g.children[0].material.opacity = Math.min(1, k * 1.4);
    });
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    group.rotation.y = -0.32 + cx + scrollP * 0.5 + Math.sin(now / 2600) * 0.04;
    group.rotation.x = 0.12 + cy - scrollP * 0.2;
    renderer.render(scene, cam);
  }
  function loop() { if (!vis) return; frame(performance.now()); requestAnimationFrame(loop); }
  if (reduce) frame(0); else loop();
  }
})();
