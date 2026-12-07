/* The Home hero's swirl in 3D (home-3d.html).

   The 47 strands of the iDICE swirl are drawn on a canvas as flat ribbons, each on its own depth: the strands are ranked
   by height and spread through a slab of space, so the swirl reads as one ribbon of silk. It then moves on three slow
   clocks that never line up, so the motion never visibly repeats:
     - the whole swirl turns a little on its vertical axis (16deg either way, one sway every 46s),
     - and on its horizontal axis (9deg, every 61s),
     - and a soft wave runs along the strands in depth (one ripple every 18s).
   On load it starts flat, exactly like the still image it replaces, and opens into depth over 2.4s on the site's
   --ease-out curve. With a fine pointer the swirl leans up to 3deg toward it, eased (it follows, never snaps).

   Calm by design: nothing moves faster than a slow breath. It still moves on its own for more than 5 seconds, so it has a
   pause button (WCAG 2.2.2); a pause slows it to a stop over about half a second instead of freezing mid-move. It stops
   drawing while off screen or in a background tab. Reduced motion (the system setting or the site's own): no canvas at
   all, the still image stays. No canvas support or no data: the still image stays. */
(function () {
  "use strict";
  var data = window.IDICE_SWIRL;
  var box = document.querySelector(".hero-swirl.is-3d");
  if (!data || !box) return;
  var canvas = box.querySelector("canvas");
  var ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  var hero = box.closest(".hero") || box.parentNode;
  var btn = document.querySelector(".swirl-toggle");
  var root = document.documentElement;
  var mqReduce = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  var mqFine = window.matchMedia ? matchMedia("(hover: hover) and (pointer: fine)") : null;
  var mqShown = window.matchMedia ? matchMedia("(min-width: 861px)") : null;

  /* ---- the site's --ease-out, cubic-bezier(0.23, 1, 0.32, 1), solved for y at x */
  function bezier(x1, y1, x2, y2) {
    function a(p1, p2) { return 1 - 3 * p2 + 3 * p1; }
    function b(p1, p2) { return 3 * p2 - 6 * p1; }
    function c(p1) { return 3 * p1; }
    function at(t, p1, p2) { return ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t; }
    function slope(t, p1, p2) { return 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1); }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 8; i++) {
        var s = slope(t, x1, x2);
        if (Math.abs(s) < 1e-6) break;
        t -= (at(t, x1, x2) - x) / s;
      }
      t = Math.min(1, Math.max(0, t));
      return at(t, y1, y2);
    };
  }
  var easeOut = bezier(0.23, 1, 0.32, 1);

  /* ---- path strings -> flat polygons (the strands use M C c s l h v Z only) */
  function flatten(d) {
    var tok = d.match(/[A-Za-z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g), i = 0, cmd = "", pts = [];
    var x = 0, y = 0, sx = 0, sy = 0, cx2 = 0, cy2 = 0, prev = "";
    function n() { return parseFloat(tok[i++]); }
    function cubic(x1, y1, x2, y2, x3, y3) {
      var len = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
      var steps = Math.max(2, Math.min(20, Math.ceil(len / 5)));
      for (var k = 1; k <= steps; k++) {
        var t = k / steps, u = 1 - t;
        pts.push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
                 u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
      }
      cx2 = x2; cy2 = y2; x = x3; y = y3;
    }
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
      var reflect = /[CcSs]/.test(prev);
      switch (cmd) {
        case "M": x = sx = n(); y = sy = n(); pts.push(x, y); cmd = "L"; break;
        case "L": x = n(); y = n(); pts.push(x, y); break;
        case "l": x += n(); y += n(); pts.push(x, y); break;
        case "h": x += n(); pts.push(x, y); break;
        case "v": y += n(); pts.push(x, y); break;
        case "C": cubic(n(), n(), n(), n(), n(), n()); break;
        case "c": var a1 = x + n(), b1 = y + n(), a2 = x + n(), b2 = y + n(), a3 = x + n(), b3 = y + n(); cubic(a1, b1, a2, b2, a3, b3); break;
        case "s": var r1 = reflect ? 2 * x - cx2 : x, q1 = reflect ? 2 * y - cy2 : y;
          var s2 = x + n(), t2 = y + n(), s3 = x + n(), t3 = y + n(); cubic(r1, q1, s2, t2, s3, t3); break;
        case "Z": case "z": x = sx; y = sy; i += 0; cmd = ""; break;
        default: i++; // unknown token: skip
      }
      prev = cmd || "Z";
      if (cmd === "" && i < tok.length && !/[A-Za-z]/.test(tok[i])) i++;
    }
    return new Float32Array(pts);
  }

  var W = data.w, H = data.h, strands = data.paths.map(function (d) {
    var p = flatten(d), my = 0;
    for (var k = 1; k < p.length; k += 2) my += p[k];
    return { p: p, my: my / (p.length / 2), out: new Float32Array(p.length), z: 0, depth: 0 };
  });
  // depth order: strands ranked by their mean height become layers front to back
  strands.slice().sort(function (a, b) { return a.my - b.my; }).forEach(function (s, r, all) { s.rank = r / (all.length - 1); });
  function tints() { var m = root.getAttribute("data-cvd"); return (data.tints && data.tints[m]) || data.tint; }

  /* ---- layout: the canvas covers the whole hero (the hero clips it), the swirl sits where the still image sits:
     265% of the box wide, centred at 50% / 56% of the box, turned 114.3deg (see .hero-swirl img in site.css) */
  var dpr = 1, cw = 0, ch = 0, ox = 0, oy = 0, k = 1;
  function layout() {
    var hb = hero.getBoundingClientRect(), bb = box.getBoundingClientRect();
    if (!bb.width) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = hb.width; ch = hb.height;
    canvas.style.left = (hb.left - bb.left) + "px";
    canvas.style.top = (hb.top - bb.top) + "px";
    canvas.style.width = cw + "px";
    canvas.style.height = ch + "px";
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ox = bb.left - hb.left + bb.width * 0.5;
    oy = bb.top - hb.top + bb.height * 0.56;
    k = (bb.width * 2.65) / W;
    return true;
  }

  /* ---- the scene */
  var ROT = 114.3 * Math.PI / 180, cosR = Math.cos(ROT), sinR = Math.sin(ROT);
  var DEPTH = 120;            // svg units the strands spread through, front to back
  var WAVE = 16;              // svg units the ripple moves a strand in depth
  var CAMERA = 1500;          // px from the screen to the eye: long lens, gentle perspective
  var TAU = Math.PI * 2;
  var t = 0;                  // scene clock in seconds (only runs while playing)
  var speed = 1, target = 1;  // eased 1 <-> 0 on pause/play
  var open = 0;               // 0 = flat (like the still image), 1 = full depth
  var openStart = -1;
  var lean = { x: 0, y: 0, tx: 0, ty: 0 };

  function draw() {
    var o = easeOut(open);
    var ry = (16 * Math.sin(TAU * t / 46) + lean.x) * Math.PI / 180 * o;
    var rx = (9 * Math.sin(TAU * t / 61 + 1.1) + lean.y) * Math.PI / 180 * o;
    var cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
    var phase = TAU * t / 18;

    function project(u, v, z, out, j) {
      var px = (u * cosR - v * sinR) * k, py = (u * sinR + v * cosR) * k, pz = z * k;
      var x1 = px * cY + pz * sY, z1 = -px * sY + pz * cY;
      var y2 = py * cX - z1 * sX, z2 = py * sX + z1 * cX;
      var s = CAMERA / (CAMERA + z2);
      out[j] = ox + x1 * s; out[j + 1] = oy + y2 * s;
      return z2;
    }

    for (var a = 0; a < strands.length; a++) {
      var st = strands[a], p = st.p, q = st.out, base = (st.rank - 0.5) * DEPTH * o, zs = 0;
      for (var j = 0; j < p.length; j += 2) {
        var u = p[j] - W / 2, v = p[j + 1] - H / 2;
        var z = base + WAVE * o * Math.sin(u * 0.011 + phase + st.rank * 2.2);
        zs += project(u, v, z, q, j);
      }
      st.depth = zs / (p.length / 2);
    }
    strands.sort(function (a, b) { return b.depth - a.depth; }); // far first

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    // the colour runs along the swirl's own length, as in the still image
    var e = new Float32Array(4); project(-W / 2, 0, 0, e, 0); project(W / 2, 0, 0, e, 2);
    var g = ctx.createLinearGradient(e[0], e[1], e[2], e[3]);
    var tint = tints();
    for (var c = 0; c < tint.length; c++) g.addColorStop(c / (tint.length - 1), tint[c]);
    ctx.fillStyle = g;
    var span = DEPTH * k * 0.5 + 1;
    for (var b = 0; b < strands.length; b++) {
      var sb = strands[b], r = sb.out;
      // the far strands fade back a little: depth you can feel, not see
      ctx.globalAlpha = 1 - 0.38 * o * Math.min(1, Math.max(0, (sb.depth / span + 1) / 2));
      ctx.beginPath();
      ctx.moveTo(r[0], r[1]);
      for (var m = 2; m < r.length; m += 2) ctx.lineTo(r[m], r[m + 1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ---- the loop: runs only when wanted, visible, on screen and the box is shown */
  var raf = 0, last = 0, onScreen = true, userPaused = false, live = false;
  function reduced() { return (mqReduce && mqReduce.matches) || root.getAttribute("data-motion") === "reduce"; }
  function shown() { return !mqShown || mqShown.matches; }
  function frame(now) {
    raf = 0;
    var real = last ? Math.min(1, (now - last) / 1000) : 0;   // eases use real time, so a slow frame still settles on time
    var dt = Math.min(0.1, real);                               // the scene clock never jumps more than 0.1s
    last = now;
    if (openStart < 0) openStart = now;
    open = Math.min(1, (now - openStart) / 2400);
    speed += (target - speed) * (1 - Math.exp(-real * 6));      // ~0.5s to settle
    lean.x += (lean.tx - lean.x) * (1 - Math.exp(-real * 2.2));  // the lean follows softly
    lean.y += (lean.ty - lean.y) * (1 - Math.exp(-real * 2.2));
    t += dt * speed;
    draw();
    var settling = Math.abs(target - speed) > 0.002 || open < 1 || Math.abs(lean.tx - lean.x) > 0.01 || Math.abs(lean.ty - lean.y) > 0.01;
    if (target > 0 || settling) schedule();
    else last = 0;
  }
  function schedule() {
    if (!raf && live && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }

  function start() {
    if (live || reduced() || !shown()) return;
    if (!layout()) return;
    live = true;
    box.classList.add("is-live");
    if (btn) btn.hidden = false;
    schedule();
  }
  function stop() {
    halt();
    live = false;
    box.classList.remove("is-live");
    if (btn) btn.hidden = true;
    openStart = -1; open = 0;
  }
  function check() { if (reduced() || !shown()) stop(); else start(); }

  if (btn) btn.addEventListener("click", function () {
    userPaused = !userPaused;
    target = userPaused ? 0 : 1;
    btn.classList.toggle("is-paused", userPaused);
    btn.setAttribute("aria-label", userPaused ? "Play the moving swirl" : "Pause the moving swirl");
    btn.setAttribute("aria-pressed", userPaused ? "true" : "false");
    schedule();
  });

  if (mqFine && mqFine.matches) hero.addEventListener("pointermove", function (ev) {
    if (userPaused) return;
    var r = hero.getBoundingClientRect();
    lean.tx = ((ev.clientX - r.left) / r.width - 0.5) * 6;   // up to 3deg either way
    lean.ty = -((ev.clientY - r.top) / r.height - 0.5) * 6;
    schedule();
  });
  if (mqFine) hero.addEventListener("pointerleave", function () { lean.tx = 0; lean.ty = 0; schedule(); });

  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    onScreen = es[0].isIntersecting;
    if (onScreen) schedule(); else halt();
  }).observe(hero);
  document.addEventListener("visibilitychange", function () { if (document.hidden) halt(); else schedule(); });
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { check(); if (live && layout()) { if (!raf) draw(); schedule(); } }, 120);
  });
  if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener("change", check);
  if (mqShown && mqShown.addEventListener) mqShown.addEventListener("change", check);
  new MutationObserver(function () { check(); if (live && !raf) draw(); }).observe(root, { attributes: true, attributeFilter: ["data-motion", "data-text", "data-cvd"] });

  // for checking only: ?swirldebug exposes the draw call and the state (timing a frame, testing pause in a hidden tab)
  if (/[?&]swirldebug(?:[=&]|$)/.test(location.search)) window.__swirl = {
    draw: draw, step: function (ms) { frame((last || performance.now()) + ms); },
    state: function () { return { t: t, speed: speed, target: target, open: open, live: live, raf: !!raf }; } };

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
