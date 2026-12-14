/* iDICE prototype behaviour. No libraries. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  /* ---- Pre-load skeleton -------------------------------------------------
     The small script in the page head adds "is-loading" before anything paints.
     The blocks stay invisible for 150 ms, then show as a skeleton if the page is
     still not ready. This file ends that state once the fonts have arrived.
     Add ?loading=slow to any address to hold the skeleton and see it. */
  var slow = params.get("loading") === "slow";
  var began = window.performance ? performance.now() : 0;
  function done() {
    var waited = (window.performance ? performance.now() : 0) - began;
    if (slow || waited > 150) root.classList.add("was-skeleton");   /* it was seen: fade in, skip the entrance */
    root.classList.remove("is-loading");
    setTimeout(function () { root.classList.add("settled"); root.classList.remove("was-skeleton"); }, 3400);   /* after the longest entrance */
  }
  function whenReady() {
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (r) { setTimeout(r, 1200); });
    Promise.race([fonts, cap]).then(function () { setTimeout(done, slow ? 1600 : 0); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", whenReady);
  else whenReady();

  document.addEventListener("DOMContentLoaded", function () {
    /* ---- Test settings: text size, motion and headline font, saved in this browser (set on the notes page) ---- */
    var TEST_KEY = "idice-test";
    var deviceMore = window.matchMedia ? matchMedia("(prefers-contrast: more)") : null;
    var readPrefs = function () {
      var p; try { p = JSON.parse(localStorage.getItem(TEST_KEY) || "{}"); } catch (e) { p = {}; }
      if (p.font && p.font !== "fraunces") delete p.font;   /* "grotesk" was a choice while Fraunces was the default; Grotesk is the default now */
      return p;
    };
    /* The test bar can be closed. It stays closed in this tab until a setting changes. */
    var BAR_KEY = "idice-testbar-closed";
    var barClosed = function () { try { return sessionStorage.getItem(BAR_KEY) === "1"; } catch (e) { return false; } };
    var applyPrefs = function (p) {
      ["text", "motion", "font", "cvd"].forEach(function (k) {
        if (p[k] && p[k] !== "normal") root.setAttribute("data-" + k, p[k]); else root.removeAttribute("data-" + k);
      });
      /* Black and white ("bw") is higher contrast plus no colour: data-contrast="more" carries every higher-contrast rule, data-bw adds the rest */
      /* the swirl images have a version per colour vision mode (assets/motif/swirl-tint-protan.svg and so on) */
      var mode = /^(protan|deutan|tritan)$/.test(p.cvd) ? p.cvd : "";
      document.querySelectorAll('img[src*="assets/motif/swirl-"]').forEach(function (img) {
        var base = img.getAttribute("data-src-base") || img.getAttribute("src").replace(/-(protan|deutan|tritan)(?=\.svg)/, "");
        img.setAttribute("data-src-base", base);
        var want = mode ? base.replace(/\.svg/, "-" + mode + ".svg") : base;
        if (img.getAttribute("src") !== want) img.setAttribute("src", want);
      });
      var c = p.contrast === "more" || p.contrast === "standard" || p.contrast === "bw" ? p.contrast : (deviceMore && deviceMore.matches ? "more" : "standard");
      if (c === "more" || c === "bw") root.setAttribute("data-contrast", "more"); else root.removeAttribute("data-contrast");
      if (c === "bw") root.setAttribute("data-bw", ""); else root.removeAttribute("data-bw");
      var on = [];
      if (p.text === "big") on.push("BIG text"); else if (p.text === "small") on.push("small text");
      if (p.contrast === "more") on.push("higher contrast"); else if (p.contrast === "bw") on.push("black and white"); else if (p.contrast === "standard") on.push("standard contrast");
      if (p.motion === "reduce") on.push("reduced motion");
      if (p.font === "fraunces") on.push("Fraunces headlines");
      if (p.cvd === "protan") on.push("red-weak colours"); else if (p.cvd === "deutan") on.push("green-weak colours"); else if (p.cvd === "tritan") on.push("blue-weak colours");
      var bar = document.querySelector(".test-bar");
      if (!on.length || barClosed()) { if (bar) bar.remove(); return; }
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "test-bar";
        bar.setAttribute("role", "region");
        bar.setAttribute("aria-label", "Test settings");
        var skip = document.querySelector(".skip");
        document.body.insertBefore(bar, skip ? skip.nextSibling : document.body.firstChild);
      }
      bar.innerHTML = "";
      var msg = document.createElement("span"); msg.textContent = "Test settings on: " + on.join(", ") + ".";
      var change = document.createElement("a"); change.href = "notes.html#settings"; change.textContent = "Change";
      var reset = document.createElement("button"); reset.type = "button"; reset.textContent = "Reset";
      reset.addEventListener("click", function () { localStorage.removeItem(TEST_KEY); applyPrefs({}); syncForm({}); });
      var close = document.createElement("button"); close.type = "button"; close.className = "tb-x"; close.setAttribute("aria-label", "Close this notice");
      close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      close.addEventListener("click", function () {
        try { sessionStorage.setItem(BAR_KEY, "1"); } catch (e) {}
        bar.remove();
        var to = document.querySelector("[data-set-btn]") || document.getElementById("main"); if (to) to.focus();
      });
      bar.appendChild(msg); bar.appendChild(change); bar.appendChild(reset); bar.appendChild(close);
    };
    /* Two forms can hold the settings: the settings menu in the header (every page) and Test settings on the notes page.
       Both stay in step. */
    var forms = Array.prototype.slice.call(document.querySelectorAll("[data-settings]"));
    var syncForm = function (p) {
      forms.forEach(function (form) {
        ["text", "motion", "font", "cvd"].forEach(function (k) {
          var want = p[k] || "normal";
          form.querySelectorAll('input[name="' + k + '"]').forEach(function (i) { i.checked = i.value === want; });
        });
        form.querySelectorAll('input[name="contrast"]').forEach(function (i) { i.checked = i.value === (p.contrast || "device"); });
        form.querySelectorAll('select[name="contrast"]').forEach(function (s) { s.value = p.contrast || "device"; });
        form.querySelectorAll('select[name="cvd"]').forEach(function (s) { s.value = p.cvd || "normal"; });
        var t = savedTheme() || "light";
        form.querySelectorAll('input[name="theme"]').forEach(function (i) { i.checked = i.value === t; });
      });
    };

    /* ---- Theme: light by default. Dark (or following the device) is remembered once picked. ---- */
    var THEME_KEY = "idice-theme";
    var deviceDark = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
    function savedTheme() { try { var t = localStorage.getItem(THEME_KEY); return t === "dark" || t === "device" ? t : null; } catch (e) { return null; } }
    function showTheme(animate) {
      var s = savedTheme(), t = s === "dark" || (s === "device" && deviceDark && deviceDark.matches) ? "dark" : "light";
      if (animate) {
        root.classList.add("theme-changing");
        clearTimeout(showTheme.t);
        showTheme.t = setTimeout(function () { root.classList.remove("theme-changing"); }, 320);
      }
      root.setAttribute("data-theme", t);
      /* the header logo: its dark-theme source applies whenever the theme is dark, chosen or from the device */
      document.querySelectorAll("[data-logo-dark]").forEach(function (s) {
        var want = t === "dark" ? "all" : "not all";
        if (s.media !== want) s.media = want;
      });
      document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
        b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      });
    }
    function pickTheme(t, animate) {
      try { if (t === "dark" || t === "device") localStorage.setItem(THEME_KEY, t); else localStorage.removeItem(THEME_KEY); } catch (e) {}
      showTheme(animate);
    }
    showTheme(false);
    if (deviceMore) {
      var followContrast = function () { if (!readPrefs().contrast) applyPrefs(readPrefs()); };
      if (deviceMore.addEventListener) deviceMore.addEventListener("change", followContrast); else deviceMore.addListener(followContrast);
    }
    if (deviceDark) {
      var follow = function () { if (savedTheme() === "device") showTheme(true); };
      if (deviceDark.addEventListener) deviceDark.addEventListener("change", follow); else deviceDark.addListener(follow);
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        pickTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
        syncForm(readPrefs());
      });
    });
    window.addEventListener("storage", function (e) { if (e.key === THEME_KEY) { showTheme(true); syncForm(readPrefs()); } });
    applyPrefs(readPrefs());
    syncForm(readPrefs());
    forms.forEach(function (form) {
      form.addEventListener("change", function (e) {
        if (!e.target.name) return;
        if (e.target.name === "theme") pickTheme(e.target.value, true);
        else {
          var p = readPrefs(); p[e.target.name] = e.target.value;
          if (e.target.name === "contrast" && e.target.value === "device") delete p.contrast;
          try { sessionStorage.removeItem(BAR_KEY); } catch (e2) {}
          localStorage.setItem(TEST_KEY, JSON.stringify(p)); applyPrefs(p);
        }
        syncForm(readPrefs());
      });
      form.addEventListener("reset", function (e) {
        e.preventDefault();
        localStorage.removeItem(TEST_KEY); pickTheme("light", true); applyPrefs({}); syncForm({});
      });
      form.addEventListener("submit", function (e) { e.preventDefault(); });
    });

    /* ---- Settings menu: the gear at the right of the header opens a panel with every setting ----
       A disclosure, not a modal: the page stays usable. It closes on Escape (focus returns to the gear),
       on a click outside, or with its close button. Opening moves focus to the first chosen option. */
    var setBtn = document.querySelector("[data-set-btn]");
    var setPanel = document.querySelector("[data-set-panel]");
    if (setBtn && setPanel) {
      /* On phones the gear is hidden and the menu's Settings row opens the panel; the panel then grows from, and
         hands focus back to, the menu button, which is what stays on screen. */
      var setOrigin = function () { return setBtn.offsetParent ? setBtn : (document.querySelector(".menu-btn") || setBtn); };
      var setOpen = function (open, refocus) {
        setBtn.setAttribute("aria-expanded", String(open));
        if (open) {
          setPanel.hidden = false;
          /* grow out of the gear wherever it sits in the header (Apply now stands to its right) */
          var g = setOrigin().getBoundingClientRect(), pr = setPanel.getBoundingClientRect();
          setPanel.style.transformOrigin = Math.round(g.left + g.width / 2 - pr.left) + "px -4px";
          void setPanel.offsetWidth;   /* lay it out closed first, so the opening transition runs */
          setPanel.classList.add("is-open");
          var first = setPanel.querySelector("input:checked") || setPanel.querySelector("input, button");
          requestAnimationFrame(function () { if (first) first.focus({ preventScroll: true }); });
        } else {
          setPanel.classList.remove("is-open");
          clearTimeout(setOpen.t);
          setOpen.t = setTimeout(function () { if (!setPanel.classList.contains("is-open")) setPanel.hidden = true; }, 200);
          if (refocus) setOrigin().focus();
        }
      };
      setBtn.addEventListener("click", function () { setOpen(setBtn.getAttribute("aria-expanded") !== "true"); });
      document.querySelectorAll("[data-set-open]").forEach(function (b) {
        b.addEventListener("click", function () {
          var mb = document.querySelector(".menu-btn");
          if (mb && root.classList.contains("menu-open")) mb.click();
          setOpen(true);
        });
      });
      setPanel.querySelectorAll("[data-set-close]").forEach(function (b) { b.addEventListener("click", function () { setOpen(false, true); }); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && setPanel.classList.contains("is-open")) {
          /* Esc with a dropdown's list open closes only that list (the select does it itself); the next Esc closes the menu */
          var listOpen = false; try { listOpen = !!setPanel.querySelector("select:open"); } catch (err) {}
          if (listOpen) return;
          e.stopPropagation(); setOpen(false, true);
        }
      });
      document.addEventListener("pointerdown", function (e) {
        if (setPanel.classList.contains("is-open") && !setPanel.contains(e.target) && !setBtn.contains(e.target) && !e.target.closest("[data-set-open]")) setOpen(false);
      });
      /* tabbing past the last control closes it, so focus never sits behind a closed panel */
      setPanel.addEventListener("focusout", function (e) {
        if (e.relatedTarget && !setPanel.contains(e.relatedTarget) && e.relatedTarget !== setBtn) setOpen(false);
      });
    }

    /* ---- Headlines: split into words so they can arrive one by one --------
       The full text stays available to assistive technology through aria-label. */
    document.querySelectorAll("main h1.display, .close .display").forEach(function (h) {
      var text = h.textContent.replace(/\s+/g, " ").trim();
      h.setAttribute("aria-label", text);
      /* A headline may ask for its first words to be set light, and one word to be picked out. */
      var light = Number(h.getAttribute("data-light")) || 0;
      var accent = h.hasAttribute("data-accent") ? Number(h.getAttribute("data-accent")) : -1;
      h.textContent = "";
      text.split(" ").forEach(function (word, i) {
        var span = document.createElement("span");
        span.className = "word" + (i < light ? " lt" : "") + (i === accent ? " ac" : "");
        span.setAttribute("aria-hidden", "true");
        span.style.setProperty("--w", i);
        span.textContent = word;
        h.appendChild(span);
        h.appendChild(document.createTextNode(" "));
      });
      h.classList.add("words");
    });

    /* ---- Arrows: a second arrow follows the first through on hover ---------- */
    document.querySelectorAll(":is(.btn, .textlink, a.fund, .open-line) .ic-arrow-right").forEach(function (icon) {
      var wrap = document.createElement("span");
      wrap.className = "arrow";
      wrap.setAttribute("aria-hidden", "true");
      icon.parentNode.replaceChild(wrap, icon);
      wrap.appendChild(icon);
      wrap.appendChild(icon.cloneNode(true));
    });

    /* ---- Header ---------------------------------------------------------- */
    var head = document.querySelector(".site-head");
    var onScroll = function () { if (head) head.classList.toggle("stuck", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var menuBtn = document.querySelector(".menu-btn");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = root.classList.toggle("menu-open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        document.body.style.overflow = open ? "hidden" : "";
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && root.classList.contains("menu-open")) menuBtn.click();
      });
    }

    /* ---- Apply bar: publish its real height, so the page's bottom spacing and focus scrolling match it at any text size ---- */
    var applyBar = document.querySelector(".apply-bar");
    if (applyBar && window.ResizeObserver) {
      new ResizeObserver(function () {
        var h = applyBar.getBoundingClientRect().height;
        if (h) root.style.setProperty("--apply-bar-h", Math.ceil(h) + "px");
      }).observe(applyBar);
    }

    /* ---- Portrait slots: use the photo if the file exists ---------------- */
    document.querySelectorAll(".portrait img").forEach(function (img) {
      var ok = function () { img.closest(".portrait").classList.add("has-photo"); };
      var no = function () { img.remove(); };
      if (img.complete) { img.naturalWidth ? ok() : no(); }
      else { img.addEventListener("load", ok); img.addEventListener("error", no); }
    });

    /* ---- Founder stories on Home: a carousel that turns every 8 seconds ----
       It holds while a mouse is over it, while a keyboard user is inside it, while it is off screen
       and while the tab is hidden. A phone has no hover, so a tap on the controls or a swipe stops it
       for good: the visitor has taken over. The pause button (WCAG 2.2.2) stops and restarts it outright. The line under the current
       founder is a CSS animation, so holding is only pausing that animation: it carries on from
       where it stopped, and the story turns when it ends. With reduced motion it starts paused. */
    (function (fs) {   /* its own scope: other parts of this file also use names like go and why */
      if (!fs) return;
      var slides = Array.prototype.slice.call(fs.querySelectorAll(".fs-slide"));
      var rings = slides.map(function (sl) { return sl.querySelector(".fs-ring-fill"); });
      var nav = fs.querySelector(".fs-step");
      var dots = Array.prototype.slice.call(fs.querySelectorAll(".fs-dots button"));
      var stage = fs.querySelector(".fs-stage");
      var touched = false;
      var now = 0;
      var stopped = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce";
      var why = { hover: false, focus: false, away: true, hidden: document.hidden };
      var toggle = fs.querySelector(".fs-toggle");
      var hold = function () {
        fs.classList.toggle("is-held", stopped || why.hover || why.focus || why.away || why.hidden);
        fs.classList.toggle("is-stopped", stopped);
        if (toggle) {
          toggle.classList.toggle("is-paused", stopped);
          toggle.setAttribute("aria-label", stopped ? "Play the stories" : "Pause the stories");
        }
        stage.setAttribute("aria-live", stopped ? "polite" : "off");   /* announce changes only when the visitor is driving */
      };
      /* The controls sit on the current story's category line, at its right. Measured with offsetTop,
         which ignores the words' entrance movement, so the controls never jump. */
      var place = function () {
        var sec = slides[now].querySelector(".fs-sector");
        if (!sec || !nav) return;
        fs.style.setProperty("--fs-nav-w", nav.offsetWidth + "px");
        stage.style.setProperty("--fs-nav-y", (sec.offsetTop + (sec.offsetHeight - nav.offsetHeight) / 2) + "px");
      };
      var restart = function (r) { if (!r) return; r.style.animation = "none"; void r.getBoundingClientRect(); r.style.animation = ""; };
      var go = function (i) {
        now = (i + slides.length) % slides.length;
        slides.forEach(function (sl, n) {
          var on = n === now;
          sl.classList.toggle("is-on", on);
          sl.setAttribute("aria-hidden", on ? "false" : "true");
          if (on) sl.removeAttribute("inert"); else sl.setAttribute("inert", "");
        });
        dots.forEach(function (d, n) { d.classList.toggle("is-on", n === now); });
        restart(rings[now]);   /* a fresh ring, even when the same story is picked again */
        place();
      };
      var steer = function (i) { if (touched) { stopped = true; hold(); } go(i); };
      fs.addEventListener("pointerdown", function (e) { touched = e.pointerType !== "mouse"; });
      dots.forEach(function (b) {
        b.addEventListener("click", function () { steer(Number(b.getAttribute("data-fs-go"))); });
      });
      fs.querySelectorAll("[data-fs-jump]").forEach(function (b) {   /* the wrap-up's list of founders */
        b.addEventListener("click", function () { stopped = true; hold(); go(Number(b.getAttribute("data-fs-jump"))); });
      });
      fs.querySelector('[data-fs="prev"]').addEventListener("click", function () { steer(now - 1); });
      fs.querySelector('[data-fs="next"]').addEventListener("click", function () { steer(now + 1); });
      if (toggle) toggle.addEventListener("click", function () {
        stopped = !stopped;
        hold();
        if (!stopped) restart(rings[now]);   /* play: a fresh 8 seconds */
      });
      rings.forEach(function (r, n) {
        if (r) r.addEventListener("animationend", function () { if (n === now && !stopped) go(now + 1); });
      });
      if (window.ResizeObserver) new ResizeObserver(place).observe(stage);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
      fs.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { why.hover = true; hold(); } });
      fs.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { why.hover = false; hold(); } });
      fs.addEventListener("focusin", function (e) { why.focus = e.target.matches(":focus-visible"); hold(); });
      fs.addEventListener("focusout", function (e) { if (!fs.contains(e.relatedTarget)) { why.focus = false; hold(); } });
      document.addEventListener("visibilitychange", function () { why.hidden = document.hidden; hold(); });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) { why.away = !es[0].isIntersecting; hold(); }, { threshold: 0.35 }).observe(fs);
      } else {
        why.away = false;
      }
      /* On touch, a sideways swipe across the story moves one founder on or back. */
      var x0 = null;
      stage.addEventListener("pointerdown", function (e) { x0 = e.pointerType === "mouse" ? null : e.clientX; });
      stage.addEventListener("pointerup", function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 48) steer(now + (dx < 0 ? 1 : -1));
      });
      stage.addEventListener("pointercancel", function () { x0 = null; });
      go(0);
      fs.dataset.ready = "1";
      hold();
    })(document.querySelector(".fs"));

    /* ---- Founder growth charts: read each quarter's value ----
       With a mouse, point along the line. With the keyboard, Tab to the chart and use the arrow keys
       (Home and End jump to the first and last quarter). The chart is a slider to assistive technology,
       so each step is announced as "Q2 2025: ₦420m"; the hidden table still lists every quarter. */
    document.querySelectorAll(".fs-chart").forEach(function (fig) {
      var pts = JSON.parse(fig.getAttribute("data-points") || "[]");
      var plot = fig.querySelector(".fs-plot"), hover = fig.querySelector(".fs-hover"), tip = fig.querySelector(".fs-tip");
      if (!pts.length || !plot) return;
      var loanLine = plot.querySelector(".fs-loan");
      var loanX = loanLine ? parseFloat(loanLine.getAttribute("x1")) : null;
      var head = fig.querySelector(".fs-chart-head");
      var what = head ? head.firstChild.textContent.trim() : "Value";
      var at = pts.length - 1;
      var say = function (i) {
        var s = pts[i][0] + ": " + pts[i][1];
        if (loanX !== null && Math.abs(pts[i][2] - loanX) < 0.5) s += ", the quarter of the iDICE loan";
        return s;
      };
      var show = function (i) {
        at = i;
        hover.style.setProperty("--x", pts[i][2] + "%");
        hover.style.setProperty("--y", pts[i][3] + "%");
        tip.textContent = pts[i][0] + " · " + pts[i][1];
        hover.classList.toggle("at-start", pts[i][2] < 12);
        hover.classList.toggle("at-end", pts[i][2] > 88);
        hover.hidden = false;
        plot.setAttribute("aria-valuenow", String(i + 1));
        plot.setAttribute("aria-valuetext", say(i));
      };
      /* make the plot a keyboard control */
      plot.removeAttribute("aria-hidden");
      plot.tabIndex = 0;
      plot.setAttribute("role", "slider");
      plot.setAttribute("aria-label", what + " by quarter. Use the arrow keys to read each quarter.");
      plot.setAttribute("aria-valuemin", "1");
      plot.setAttribute("aria-valuemax", String(pts.length));
      plot.setAttribute("aria-valuenow", String(at + 1));
      plot.setAttribute("aria-valuetext", say(at));
      plot.querySelectorAll(":scope > :not(.fs-hover)").forEach(function (el) { el.setAttribute("aria-hidden", "true"); });
      hover.setAttribute("aria-hidden", "true");
      plot.addEventListener("keydown", function (e) {
        var k = e.key, i = at;
        if (k === "ArrowRight" || k === "ArrowUp") i = Math.min(pts.length - 1, at + 1);
        else if (k === "ArrowLeft" || k === "ArrowDown") i = Math.max(0, at - 1);
        else if (k === "Home") i = 0;
        else if (k === "End") i = pts.length - 1;
        else if (k === "PageUp") i = Math.min(pts.length - 1, at + 4);
        else if (k === "PageDown") i = Math.max(0, at - 4);
        else return;
        e.preventDefault();
        show(i);
      });
      plot.addEventListener("focus", function () { if (plot.matches(":focus-visible")) show(at); });
      plot.addEventListener("blur", function () { hover.hidden = true; });
      plot.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = plot.getBoundingClientRect();
        show(Math.max(0, Math.min(pts.length - 1, Math.round((e.clientX - r.left) / r.width * (pts.length - 1)))));
      });
      plot.addEventListener("pointerleave", function () { if (document.activeElement !== plot) hover.hidden = true; });
    });

    /* ---- Backers row: it drifts on its own, and can be dragged or flicked ----
       The script moves the row (no CSS animation), so a drag can pick it up where it is.
       The position wraps by the width of one list, so the loop never shows a seam. */
    var row = document.querySelector(".marquee");
    var still = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce";
    if (row && !still && window.requestAnimationFrame && window.PointerEvent) {
      var firstList = row.querySelector(".logos");
      var pos = 0, vel = 0, dragging = false, hovering = false, lastX = 0, lastMove = 0, lastFrame = 0;
      var paused = false, stripBtn = document.querySelector(".backers-toggle");
      if (stripBtn) {
        stripBtn.hidden = false;   /* only offered when the strip actually moves */
        stripBtn.addEventListener("click", function () {
          paused = !paused;
          stripBtn.classList.toggle("is-paused", paused);
          stripBtn.setAttribute("aria-label", paused ? "Play the moving logos" : "Pause the moving logos");
        });
      }
      row.classList.add("is-driven");
      /* The page carries one list. Copy it (hidden from assistive technology) until the row is at least
         two screens plus one list wide, so the loop never runs out; again if the window grows. */
      var fillRow = function () {
        var span = firstList.getBoundingClientRect().width;
        if (!span) return;
        var lists = row.querySelectorAll(".logos").length;
        while (lists * span < window.innerWidth * 2 + span) {
          var copy = firstList.cloneNode(true);
          copy.setAttribute("aria-hidden", "true");
          copy.querySelectorAll("img").forEach(function (img) { img.alt = ""; });
          row.appendChild(copy);
          lists++;
        }
      };
      fillRow();
      window.addEventListener("resize", fillRow);
      row.querySelectorAll("img").forEach(function (img) { img.draggable = false; });
      row.addEventListener("pointerdown", function (e) {
        if (e.button) return;
        dragging = true; vel = 0; lastX = e.clientX; lastMove = e.timeStamp;
        row.classList.add("dragging");
        row.setPointerCapture(e.pointerId);
      });
      row.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastMove);
        pos += dx; vel = dx / dt; lastX = e.clientX; lastMove = e.timeStamp;
      });
      var release = function (e) {
        if (!dragging) return;
        dragging = false; row.classList.remove("dragging");
        if (e.timeStamp - lastMove > 80) vel = 0;
      };
      row.addEventListener("pointerup", release);
      row.addEventListener("pointercancel", release);
      row.addEventListener("mouseenter", function () { hovering = true; });
      row.addEventListener("mouseleave", function () { hovering = false; });
      var step = function (now) {
        var dt = Math.min(64, now - (lastFrame || now)); lastFrame = now;
        var span = firstList.getBoundingClientRect().width;
        if (!dragging) {
          if (Math.abs(vel) > 0.02) { pos += vel * dt; vel *= Math.pow(0.94, dt / 16); }
          else if (!hovering && !paused) { vel = 0; pos -= span / 32000 * dt; }
        }
        if (span > 0) pos = ((pos % span) - span) % span;
        row.style.transform = "translate3d(" + pos.toFixed(2) + "px, 0, 0)";
        window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    }

    /* ---- Print: open every question so its answer is on paper, then close the ones that were closed ---- */
    var openedForPrint = [];
    window.addEventListener("beforeprint", function () {
      /* paper never scrolls, so everything still waiting to scroll in is shown now */
      document.querySelectorAll(".reveal, .close").forEach(function (g) { g.classList.add("in"); });
      root.classList.add("settled");
      openedForPrint = Array.prototype.filter.call(document.querySelectorAll("details:not([open])"), function (d) { d.open = true; return true; });
    });
    window.addEventListener("afterprint", function () { openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = []; });

    /* ---- The hero's open line: cycle through the open calls ----------------
       Every 5s the name and terms roll to the next open call (and the link goes with them). Holds while the pointer
       or keyboard focus is on it, while it is off screen or the tab is hidden, and never starts with reduced motion
       (the Motion setting, or the device's). Screen readers get the link as it stands; nothing is announced. */
    (function () {
      var line = document.querySelector(".open-line[data-cycle]");
      if (!line) return;
      var items; try { items = JSON.parse(line.getAttribute("data-cycle")); } catch (e) { return; }
      var b = line.querySelector("b"), terms = line.querySelector(".terms"), dots = (line.nextElementSibling && line.nextElementSibling.matches(".cycle-dots")) ? line.nextElementSibling.querySelectorAll("i") : [];
      if (!items || items.length < 2 || !b || !terms) return;
      var i = 0, timer = null, held = false, visible = true;
      function still() { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; }
      /* Roll one slot to new content, like a counter: the old line goes up and out, the new one comes up from below,
         and the slot eases from the old width to the new. Content comes from this page's own data-cycle. */
      function roll(slot, html) {
        var old = slot.querySelector(".roll-line:not(.is-leaving)");
        if (!old) { slot.innerHTML = html; return; }
        slot.querySelectorAll(".roll-line.is-leaving").forEach(function (n) { n.remove(); });
        var w0 = slot.getBoundingClientRect().width;
        var next = document.createElement("span");
        next.className = "roll-line is-below"; next.innerHTML = html;
        old.classList.add("is-leaving");
        slot.appendChild(next);
        slot.style.width = "";
        var w1 = slot.getBoundingClientRect().width;
        slot.style.width = w0 + "px";
        void slot.offsetWidth;
        slot.style.width = w1 + "px";
        old.classList.add("is-above");
        next.classList.remove("is-below");
        clearTimeout(slot._t);
        slot._t = setTimeout(function () { old.remove(); slot.style.width = ""; }, 640);
      }
      function show(k) {
        var it = items[k];
        roll(b, it.name); roll(terms, it.terms); line.setAttribute("href", it.href);
        dots.forEach(function (d, n) { d.classList.toggle("is-on", n === k); });
      }
      function tick() {
        if (line.matches(":hover") || line.contains(document.activeElement)) return;   /* belt and braces for the hold */
        i = (i + 1) % items.length; show(i);
      }
      function run() {
        clearInterval(timer); timer = null;
        if (!held && visible && !document.hidden && !still()) timer = setInterval(tick, 5000);
      }
      line.addEventListener("mouseenter", function () { held = true; run(); });
      line.addEventListener("mouseleave", function () { held = false; run(); });
      line.addEventListener("focusin", function () { held = true; run(); });
      line.addEventListener("focusout", function () { held = false; run(); });
      document.addEventListener("visibilitychange", run);
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(); }).observe(line);
      new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
      run();
    })();

    /* ---- Copy buttons (the Media page's one-paragraph description) ----------
       Hidden without script; with it, copies the text and says so for two seconds. */
    document.querySelectorAll("[data-copy]").forEach(function (b) {
      var src = document.getElementById(b.getAttribute("data-copy"));
      if (!src || !navigator.clipboard) return;
      var label = b.textContent;
      b.hidden = false;
      b.addEventListener("click", function () {
        navigator.clipboard.writeText(src.textContent.trim()).then(function () {
          b.textContent = "Copied"; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = label; }, 2000);
        });
      });
    });

    /* ---- Contact menus (top bar and floating button) ------------------------
       After the DKT contact-menu pattern. A disclosure, not a modal: a button with aria-expanded and a small panel
       of four routes sorted by who is asking. Both placements render the same list; only one is open at a time.
       Escape closes and returns focus to the button; a click outside or on an item closes; arrow keys move
       between items. The floating button appears once the top of the page has mostly scrolled away (60% of a
       screen), hides while the footer is on screen, and is inert whenever hidden. */
    (function () {
      var menus = Array.prototype.slice.call(document.querySelectorAll(".contact-menu"));
      if (!menus.length) return;
      var still = function () { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; };
      function parts(m) { return { btn: m.querySelector(".contact-trigger"), panel: m.querySelector(".contact-panel") }; }
      function links(m) { return Array.prototype.slice.call(m.querySelectorAll(".contact-link")); }
      function close(m, refocus) {
        var p = parts(m);
        if (!p.panel || p.panel.hidden) return;
        p.panel.classList.remove("is-open");
        p.btn.setAttribute("aria-expanded", "false");
        clearTimeout(m._t);
        m._t = setTimeout(function () { if (!p.panel.classList.contains("is-open")) p.panel.hidden = true; }, still() ? 0 : 200);
        if (refocus) p.btn.focus();
      }
      function open(m, focusEdge) {
        menus.forEach(function (o) { if (o !== m) close(o); });
        var p = parts(m);
        clearTimeout(m._t);
        p.panel.hidden = false;
        p.btn.setAttribute("aria-expanded", "true");
        requestAnimationFrame(function () { p.panel.classList.add("is-open"); });
        if (focusEdge) { var l = links(m); (focusEdge === "last" ? l[l.length - 1] : l[0]).focus(); }
      }
      menus.forEach(function (m) {
        var p = parts(m), up = p.panel.classList.contains("contact-panel--up");
        p.btn.addEventListener("click", function () { if (p.panel.hidden) open(m); else close(m); });
        p.btn.addEventListener("keydown", function (e) {
          if ((e.key === "ArrowDown" && !up) || (e.key === "ArrowUp" && up)) { e.preventDefault(); open(m, up ? "last" : "first"); }
        });
        p.panel.addEventListener("keydown", function (e) {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          var l = links(m), i = l.indexOf(document.activeElement);
          if (i < 0) return;
          e.preventDefault();
          l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus();
        });
        p.panel.addEventListener("click", function (e) { if (e.target.closest("a")) close(m); });
        /* "All contact details": glide to the footer's Contact column and put focus there */
        p.panel.addEventListener("click", function (e) {
          var a = e.target.closest('a[href="#site-contact"]'), to = document.getElementById("site-contact");
          if (!a || !to) return;
          e.preventDefault();
          to.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "center" });
          var h = to.querySelector("h2"); if (h) h.focus({ preventScroll: true });
        });
      });
      document.addEventListener("click", function (e) { menus.forEach(function (m) { if (!m.contains(e.target)) close(m); }); });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        menus.forEach(function (m) { var p = parts(m); if (!p.panel.hidden && p.panel.classList.contains("is-open")) close(m, true); });
      });

      /* the floating button */
      var fabs = Array.prototype.slice.call(document.querySelectorAll("[data-fab]"));   /* the contact button, and on Home the contents button */
      var foot = document.querySelector(".site-foot");
      if (!fabs.length || !("IntersectionObserver" in window)) return;
      var past = false, atFoot = false;
      function sync() {
        var show = past && !atFoot;
        fabs.forEach(function (fab) {
          fab.classList.toggle("is-shown", show);
          if (show) fab.removeAttribute("inert"); else { close(fab); fab.setAttribute("inert", ""); }
        });
      }
      /* the contents list marks the section on screen (aria-current), so it reads as "you are here" */
      var toc = document.querySelector(".toc-list");
      if (toc) {
        var tocLinks = Array.prototype.slice.call(toc.querySelectorAll("a[href^='#']"));
        var targets = tocLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
        var spy = function () {
          var line = window.innerHeight * 0.35, cur = -1;
          targets.forEach(function (t, n) { if (t && t.getBoundingClientRect().top <= line) cur = n; });
          tocLinks.forEach(function (a, n) { if (n === cur) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
        };
        var spyTick = false;
        window.addEventListener("scroll", function () { if (!spyTick) { spyTick = true; requestAnimationFrame(function () { spyTick = false; spy(); }); } }, { passive: true });
        spy();
      }
      /* the top of the page (hero or page head, where the top bar's Contact sits) has mostly scrolled away:
         more than 60% of a screen. One rule for every page, whatever its first block. */
      var ticking = false;
      function measure() {
        ticking = false;
        var was = past;
        past = (window.scrollY || window.pageYOffset) > window.innerHeight * 0.6;
        if (past !== was) sync();
      }
      window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }, { passive: true });
      window.addEventListener("resize", measure);
      measure(); sync();
      if (foot) new IntersectionObserver(function (es) { es.forEach(function (e) { atFoot = e.isIntersecting; sync(); }); }).observe(foot);
    })();

    /* ---- Contact form ----------------------------------------------------------
       One form, many doors: every link to contact.html#write opens it, and data-topic picks the topic first.
       On the Contact page it sits in the page; elsewhere the script lifts it from its <template> into a dialog
       (a centred card; a bottom sheet on phones). No server: once the fields check out, it opens the visitor's
       email app with the message ready, addressed to the team the topic belongs to. */
    (function () {
      var inPage = document.getElementById("write");
      var tpl = document.getElementById("talk-tpl");
      var dialog = null;
      function setup(card) {
        var f = card.querySelector("form"), done = card.querySelector(".talk-done");
        var toLabel = card.querySelector("[data-to-label]");
        function chosen() { return f.querySelector('input[name="topic"]:checked'); }
        function syncTo() { var c = chosen(); if (c && toLabel) toLabel.textContent = c.getAttribute("data-to"); }
        f.addEventListener("change", function (e) { if (e.target.name === "topic") syncTo(); });
        function check(field) {
          var input = field.querySelector("input, textarea"), v = input.value.trim(), ok = !!v;
          if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
          field.classList.toggle("invalid", !ok);
          if (ok) input.removeAttribute("aria-invalid"); else input.setAttribute("aria-invalid", "true");
          return ok;
        }
        f.querySelectorAll(".field").forEach(function (field) {
          var input = field.querySelector("input, textarea");
          input.addEventListener("input", function () { if (field.classList.contains("invalid")) check(field); });
        });
        f.addEventListener("submit", function (e) {
          e.preventDefault();
          var bad = null;
          f.querySelectorAll(".field").forEach(function (field) { if (!check(field) && !bad) bad = field; });
          if (bad) { bad.querySelector("input, textarea").focus(); return; }
          var c = chosen(), to = c.getAttribute("data-to"), topic = c.nextElementSibling.textContent;
          var el = function (n) { return f.elements.namedItem(n); };   /* not f.name: that is the form's own name */
          var name = el("name").value.trim(), first = name.split(/\s+/)[0];
          var body = el("message").value.trim() + "\n\n" + name + "\n" + el("email").value.trim();
          location.href = "mailto:" + to + "?subject=" + encodeURIComponent("iDICE: " + topic) + "&body=" + encodeURIComponent(body);
          card.querySelector("[data-first]").textContent = first;
          card.querySelector("[data-to-done]").textContent = to;
          var mail = card.querySelector("[data-mail]"); mail.href = "mailto:" + to; mail.textContent = to;
          f.hidden = true; done.hidden = false; done.focus();
          card.classList.add("is-sent");
        });
        card.querySelector("[data-talk-again]").addEventListener("click", function () { reset(card); f.querySelector("input:checked").focus(); });
        syncTo();
        return card;
      }
      function reset(card) {
        var f = card.querySelector("form");
        f.reset(); f.querySelectorAll(".field").forEach(function (x) { x.classList.remove("invalid"); x.querySelector("input, textarea").removeAttribute("aria-invalid"); });
        f.hidden = false; card.querySelector(".talk-done").hidden = true; card.classList.remove("is-sent");
        var c = f.querySelector('input[name="topic"]:checked'); card.querySelector("[data-to-label]").textContent = c.getAttribute("data-to");
      }
      function pick(card, topic) {
        if (!topic || card.classList.contains("is-sent")) return;
        var r = card.querySelector('input[name="topic"][value="' + topic + '"]');
        if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
      }
      var card = null;
      if (inPage) card = setup(inPage.querySelector("[data-talk]"));
      else if (tpl && window.HTMLDialogElement) {
        dialog = document.createElement("dialog");
        dialog.className = "talk-dialog";
        dialog.setAttribute("aria-labelledby", "write-h");
        dialog.appendChild(tpl.content.cloneNode(true));
        card = dialog.querySelector("[data-talk]");
        var x = document.createElement("button");
        x.type = "button"; x.className = "talk-x"; x.setAttribute("aria-label", "Close");
        x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
        card.insertBefore(x, card.firstChild);
        document.body.appendChild(dialog);
        setup(card);
        x.addEventListener("click", function () { dialog.close(); });
        dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener("close", function () { if (card.classList.contains("is-sent")) reset(card); });
      }
      if (!card) return;
      document.addEventListener("click", function (e) {
        var a = e.target.closest('a[href="contact.html#write"], a[href="#write"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        pick(card, a.getAttribute("data-topic"));
        if (dialog) {
          dialog.showModal();
          var c = card.querySelector('input[name="topic"]:checked'); if (c && !card.classList.contains("is-sent")) card.querySelector("#talk-name").focus();
        } else {
          inPage.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
          setTimeout(function () { card.querySelector("#talk-name").focus({ preventScroll: true }); }, still() ? 0 : 450);
        }
      });
      function still() { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; }
    })();

    /* ---- Rolling figures (the results ledgers) ------------------------------
       Each digit of a ledger figure is a strip of 0-9 twice over, in a one-line window. When the figure first
       comes into view, every strip rolls down to its digit (1.1s on --ease-out, 60ms apart from left to right),
       so the number settles like an odometer. It never counts: the figure is the real one from the first frame
       to the last. Letters and punctuation ("6 zones", "300,000") stay still. Screen readers get the plain figure;
       the rolling copy is hidden from them. Reduced motion, or no IntersectionObserver: the figure is left as text. */
    (function () {
      var figs = document.querySelectorAll(".ledger .fig");
      var still = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce";
      if (!figs.length || still || !("IntersectionObserver" in window)) return;
      var DATE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i;   // dates are not quantities: they stay still
      figs = Array.prototype.filter.call(figs, function (f) { return !DATE.test(f.textContent); });
      figs.forEach(function (fig) {
        var text = fig.textContent, i = 0;
        var plain = document.createElement("span"); plain.className = "vh"; plain.textContent = text;
        var line = document.createElement("span"); line.className = "roll-line"; line.setAttribute("aria-hidden", "true");
        text.split("").forEach(function (ch) {
          var cell = document.createElement("span");
          if (/\d/.test(ch)) {
            cell.className = "roll";
            cell.style.setProperty("--to", 10 + Number(ch));
            cell.style.setProperty("--i", i++);
            var strip = document.createElement("span"); strip.className = "roll-strip";   // its digits are drawn by CSS, so find and copy never see them
            cell.appendChild(strip);
          } else { cell.className = "roll-still"; cell.textContent = ch; }
          line.appendChild(cell);
        });
        fig.textContent = ""; fig.appendChild(plain); fig.appendChild(line); fig.classList.add("can-roll");
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var f = e.target; io.unobserve(f); f.classList.add("is-rolled");
          setTimeout(function () { f.classList.add("is-settled"); }, 1900);
        });
      }, { threshold: 0.6 });
      figs.forEach(function (f) { io.observe(f); });
    })();

    /* ---- Scroll reveal (lists only) -------------------------------------- */
    /* Blocks that reveal on scroll. Anything in a first-screen sequence, or that the visitor
       operates (the finder, the eligibility check), is left alone. */
    document.querySelectorAll(".head, .faq, .facts, .checks, .docs, .contact, .prose, .backers .wrap, section > .wrap > .chips, .two > .notice, .block > .notice").forEach(function (el) {
      if (el.closest(".seq, .seq-late, .check, .verdict, .close, [data-finder], .apply-panel, .handoff, form")) return;
      el.classList.add("reveal");
    });
    var groups = document.querySelectorAll(".reveal, .close");
    groups.forEach(function (g) {
      if (g.classList.contains("reveal")) Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--n", Math.min(i, 6)); });
    });
    if ("IntersectionObserver" in window && params.get("motion") !== "off") {
      root.classList.add("io");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
      groups.forEach(function (g) { io.observe(g); });
    } else {
      groups.forEach(function (g) { g.classList.add("in"); });
    }

    /* ---- Results on Home: the figures count up once, as the statement scrolls into view ----
       Each figure starts at the smallest number with the same count of digits, so the line never reflows.
       Screen readers get the final figure from the start. */
    var tally = document.querySelector(".tally");
    if (tally && !still && "IntersectionObserver" in window && window.requestAnimationFrame && params.get("motion") !== "off") {
      var figs = [];
      Array.prototype.forEach.call(tally.querySelectorAll("[data-tally]"), function (el) {
        var text = el.textContent;
        var m = text.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
        if (!m) return;
        var end = parseFloat(m[2].replace(/,/g, ""));
        var dec = (m[2].split(".")[1] || "").length;
        var commas = m[2].indexOf(",") > -1;
        var start = Math.pow(10, String(Math.floor(end)).length - 1);
        var show = document.createElement("span");
        var say = document.createElement("span");
        show.setAttribute("aria-hidden", "true");
        say.className = "vh";
        say.textContent = text;
        var fmt = function (v) {
          var out = v.toFixed(dec);
          if (commas) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
          return m[1] + out + m[3];
        };
        show.textContent = text;   /* the true figure stays until the count actually starts */
        el.textContent = "";
        el.appendChild(show);
        el.appendChild(say);
        figs.push({ show: show, fmt: fmt, start: start, end: end, text: text });
      });
      var tallyIo = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        tallyIo.disconnect();
        var t0 = 0, span = 1800, wait = 250;
        var tick = function (now) {
          if (!t0) t0 = now;
          var t = Math.min(1, Math.max(0, (now - t0 - wait) / span));
          var k = 1 - Math.pow(1 - t, 4);
          figs.forEach(function (f) { f.show.textContent = t === 1 ? f.text : f.fmt(f.start + (f.end - f.start) * k); });
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
      tallyIo.observe(tally);
    }

    /* ---- Funding finder --------------------------------------------------- */
    var finder = document.querySelector("[data-finder]");
    if (finder) {
      var rows = Array.prototype.slice.call(document.querySelectorAll("[data-fund]"));
      var count = document.querySelector("[data-count]");
      var empty = document.querySelector("[data-empty]");
      var list = document.querySelector("[data-list]");
      var reset = document.querySelector("[data-reset]");
      var keys = ["sector", "stage", "need"];

      keys.forEach(function (k) {
        var v = params.get(k);
        var input = v && finder.querySelector('input[name="' + k + '"][value="' + v + '"]');
        if (input) input.checked = true;
      });

      var update = function (animate) {
        var picks = {};
        var answered = 0;
        keys.forEach(function (k) {
          var c = finder.querySelector('input[name="' + k + '"]:checked');
          picks[k] = c ? c.value : null;
          finder.querySelector('[data-q="' + k + '"]').classList.toggle("done", !!c);
          if (c) answered++;
        });
        var shown = 0;
        rows.forEach(function (r) {
          var match = keys.every(function (k) {
            return !picks[k] || r.getAttribute("data-" + k).split(" ").indexOf(picks[k]) > -1;
          });
          var was = r.hidden;
          r.hidden = !match;
          if (match) {
            shown++;
            if (animate && was) { r.classList.remove("swap"); void r.offsetWidth; r.classList.add("swap"); }
          }
        });
        list.hidden = shown === 0;
        empty.hidden = shown !== 0;
        reset.hidden = answered === 0;
        var jump = finder.querySelector("[data-jump]");
        if (jump) jump.firstChild.nodeValue = shown === 0 ? "See what to do next " : answered === 0 ? "See all " + rows.length + " options " : "Show " + shown + (shown === 1 ? " option " : " options ");
        if (answered === 0) count.textContent = "All " + rows.length + " funds and programmes";
        else if (shown === 0) count.textContent = "No match for those answers";
        else count.textContent = shown + (shown === 1 ? " option fits" : " options fit") + " your answers";
      };
      finder.addEventListener("change", function () { update(true); });
      reset.addEventListener("click", function () {
        finder.querySelectorAll("input:checked").forEach(function (i) { i.checked = false; });
        update(true);
        finder.querySelector("input").focus();
      });
      update(false);
    }

    /* ---- Stories: filter the founders, then show them a dozen at a time ----
       Three filters (kind of business, fund, state), each with "All". The count line is a live region, so a
       screen reader hears the new total. "Show more" moves focus to the first row it adds. The choices are kept
       in the address, so a filtered list can be shared. */
    var sf = document.querySelector("[data-sfilter]");
    if (sf) {
      var sRows = Array.prototype.slice.call(document.querySelectorAll("[data-founder]"));
      var sList = document.querySelector("[data-slist]");
      var sCount = document.querySelector("[data-scount]");
      var sEmpty = document.querySelector("[data-sempty]");
      var sMoreRow = document.querySelector("[data-smore-row]");
      var sMore = document.querySelector("[data-smore]");
      var sShown = document.querySelector("[data-sshown]");
      var sResets = Array.prototype.slice.call(document.querySelectorAll("[data-sreset]"));
      var sState = sf.querySelector("select");
      var step = parseInt(sList.getAttribute("data-first"), 10) || 12;
      var limit = step;
      var pick = function (k) { var c = sf.querySelector('input[name="' + k + '"]:checked'); return c ? c.value : "all"; };

      ["group", "fund"].forEach(function (k) {
        var input = sf.querySelector('input[name="' + k + '"][value="' + params.get(k) + '"]');
        if (input) input.checked = true;
      });
      if (params.get("state") && sState.querySelector('option[value="' + params.get("state") + '"]')) sState.value = params.get("state");

      var sUpdate = function (animate, from) {
        var p = { group: pick("group"), fund: pick("fund"), state: sState.value };
        var active = ["group", "fund", "state"].filter(function (k) { return p[k] !== "all"; });
        var matches = sRows.filter(function (r) {
          return active.every(function (k) { return r.getAttribute("data-" + k) === p[k]; });
        });
        var k = 0;
        sRows.forEach(function (r) {
          var on = matches.indexOf(r) > -1 && matches.indexOf(r) < limit;
          if (on && animate) {   /* every row that stays or arrives rises once, 30ms apart, capped so the list never waits */
            r.style.animationDelay = Math.min(k++, 5) * 30 + "ms";
            r.classList.remove("swap"); void r.offsetWidth; r.classList.add("swap");
          }
          r.hidden = !on;
        });
        var shown = Math.min(limit, matches.length);
        var left = matches.length - shown;
        sList.hidden = matches.length === 0;
        sEmpty.hidden = matches.length !== 0;
        sMoreRow.hidden = left <= 0;
        sMore.textContent = left > step ? "Show " + step + " more founders" : "Show the last " + (left === 1 ? "founder" : left + " founders");
        sShown.textContent = "Showing " + shown + " of " + matches.length;
        sResets[0].hidden = active.length === 0;
        if (active.length === 0) sCount.textContent = "All " + sRows.length + " founders";
        else if (!matches.length) sCount.textContent = "No founders match";
        else sCount.textContent = matches.length + (matches.length === 1 ? " founder matches" : " founders match");
        if (window.history && history.replaceState) {
          var q = active.map(function (k) { return k + "=" + encodeURIComponent(p[k]); }).join("&");
          history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
        }
        if (from != null && matches[from]) {
          var target = matches[from].querySelector("a") || matches[from];
          if (target === matches[from]) target.setAttribute("tabindex", "-1");
          target.focus();
        }
      };
      sf.addEventListener("change", function () { limit = step; sUpdate(true); });
      sf.addEventListener("submit", function (e) { e.preventDefault(); });
      sMore.addEventListener("click", function () { var from = limit; limit += step; sUpdate(true, from); });
      sResets.forEach(function (b) {
        b.addEventListener("click", function () {
          sf.querySelectorAll('input[value="all"]').forEach(function (i) { i.checked = true; });
          sState.value = "all";
          limit = step;
          sUpdate(true);
          sf.querySelector("input:checked").focus();
        });
      });
      sUpdate(false);
    }

    /* ---- Eligibility check ------------------------------------------------ */
    var check = document.querySelector("[data-check]");
    if (check) {
      var names = ["registered", "sector", "trading"];
      var pass = check.querySelector("[data-pass]");
      var fail = check.querySelector("[data-fail]");
      var why = check.querySelector("[data-why]");
      var next = check.querySelector("[data-next]");
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var reasons = {
        registered: "Your business needs to be registered with the Corporate Affairs Commission (CAC). You can register at cac.gov.ng and come back.",
        sector: "The debt funds are for tech and creative businesses only.",
        trading: "The debt funds are for businesses that are already trading."
      };
      var routes = {
        trading: '<a class="btn btn-ink" href="fund-founders-lab.html">See Startup Bridge, for idea-stage founders</a>',
        sector: '<a class="btn btn-ink" href="mailto:idiceprogramme@boi.ng">Ask the team if your business counts</a>',
        registered: '<a class="btn btn-ink" href="funding.html#finder">See what else may fit</a>'
      };
      var judge = function (scroll) {
        var vals = names.map(function (n) { var c = check.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : null; });
        var say = check.querySelector("[data-verdict-say]");
        if (vals.indexOf(null) > -1) { pass.hidden = true; fail.hidden = true; if (say) say.textContent = ""; return; }
        var no = names.filter(function (n, i) { return vals[i] === "no"; });
        /* the result appears below the questions; screen readers hear a short version of it at once */
        if (say) say.textContent = no.length
          ? "Result: the debt funds are not the right fit yet. " + no.map(function (n) { return reasons[n]; }).join(" ") + " Other options are below."
          : "Result: you look eligible. You meet the three basic requirements. Start application is below.";
        pass.hidden = no.length > 0;
        fail.hidden = no.length === 0;
        if (no.length) {
          why.innerHTML = no.map(function (n) { return "<li>" + reasons[n] + "</li>"; }).join("");
          var pick = no.indexOf("trading") > -1 ? "trading" : no.indexOf("sector") > -1 ? "sector" : "registered";
          next.innerHTML = routes[pick] + '<a class="btn btn-ghost" href="funding.html#finder">Use the funding finder</a>';
        }
        if (scroll) (no.length ? fail : pass).scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
      };
      check.addEventListener("change", function () { judge(true); });
      /* Shareable states for review: ?check=yes or ?check=no */
      var preset = params.get("check");
      if (preset === "yes" || preset === "no") {
        names.forEach(function (n, i) {
          var v = preset === "no" && i !== 1 ? "no" : "yes";
          check.querySelector('input[name="' + n + '"][value="' + v + '"]').checked = true;
        });
        judge(false);
      }
    }

    /* ---- Documents checklist ---------------------------------------------- */
    var docs = document.querySelector("[data-docs]");
    if (docs) {
      var boxes = docs.querySelectorAll("input");
      var bar = document.querySelector("[data-bar]");
      var tally = document.querySelector("[data-tally]");
      var saved = [];
      try { saved = JSON.parse(sessionStorage.getItem("idice-docs") || "[]"); } catch (e) {}
      boxes.forEach(function (b, i) { b.checked = saved[i] === true; });
      var paint = function () {
        var n = docs.querySelectorAll("input:checked").length;
        bar.style.transform = "scaleX(" + n / boxes.length + ")";
        tally.textContent = n === boxes.length ? "All " + n + " ready. You can apply." : n + " of " + boxes.length + " ready";
        try { sessionStorage.setItem("idice-docs", JSON.stringify(Array.prototype.map.call(boxes, function (b) { return b.checked; }))); } catch (e) {}
      };
      docs.addEventListener("change", paint);
      paint();
    }

    /* ---- "Tell me when it opens" form ------------------------------------- */
    document.querySelectorAll("[data-notify]").forEach(function (form) {
      var field = form.querySelector(".field");
      var input = form.querySelector("input");
      input.addEventListener("input", function () { field.classList.remove("invalid"); input.removeAttribute("aria-invalid"); });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
          field.classList.add("invalid");
          input.setAttribute("aria-invalid", "true");
          input.focus();
          return;
        }
        form.classList.add("is-sent");
        form.querySelector("[data-email]").textContent = input.value.trim();
        form.querySelector(".sent").focus();
      });
      /* Shareable states for review: ?notify=error or ?notify=sent */
      var state = params.get("notify");
      if (state === "error") { field.classList.add("invalid"); input.setAttribute("aria-invalid", "true"); }
      if (state === "sent") { input.value = "amina@medisight.ng"; form.classList.add("is-sent"); form.querySelector("[data-email]").textContent = input.value; }
    });

    /* ---- End of the prototype --------------------------------------------- */
    var go = document.querySelector("[data-end-btn]");
    if (go) {
      go.addEventListener("click", function () {
        var end = document.querySelector("[data-end]");
        end.hidden = false;
        end.focus();
      });
    }
  });
})();

/* ---- A sprinkle of star-like particles: the Home hero, and the closing band plus footer ----
   A sparse field of small dots and a few four-point glints, coloured from the iDICE palette (so the colour-vision
   setting recolours them). In the hero it is denser towards the swirl on the right and thin behind the words. The
   closing band and the footer (data-stars="night", always dark) share ONE field: their canvases each draw their own
   slice of a single sky, so stars drift up out of the footer into the band with no seam. Each star twinkles on its
   own slow clock and the field drifts upwards very slowly. Drawing stops while a field is off screen or the tab is
   hidden; with reduced motion each field is drawn once and holds still. */
(function () {
  var root = document.documentElement;
  var still = function () { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; };
  var dark = function () { return root.getAttribute("data-theme") === "dark"; };
  var palette = [];
  function readPalette() {
    var cs = getComputedStyle(root);
    palette = [1, 2, 4, 5, 6, 7].map(function (n) { return cs.getPropertyValue("--mc-" + n).trim() || "#f97316"; });
  }
  readPalette();

  /* group the canvases: the closing band joins the footer when it sits directly on top of it */
  var groups = [];
  var hero = document.querySelector(".hero-stars"), close = document.querySelector(".close-stars"), foot = document.querySelector(".foot-stars");
  if (hero) groups.push([hero]);
  document.querySelectorAll(".wash-stars").forEach(function (c) { groups.push([c]); });
  if (close && foot) {
    var cb = close.parentElement.getBoundingClientRect(), fb = foot.parentElement.getBoundingClientRect();
    if (Math.abs(cb.bottom - fb.top) < 4) groups.push([close, foot]); else { groups.push([close]); groups.push([foot]); }
  } else if (close || foot) groups.push([close || foot]);

  var fields = [];
  groups.forEach(function (cvs) {
    if (!cvs[0].getContext) return;
    var parts = cvs.map(function (cv) { return { cv: cv, ctx: cv.getContext("2d"), box: cv.parentElement, top: 0, h: 0 }; });
    var night = cvs[0].getAttribute("data-stars") === "night";
    var gray = cvs[0].getAttribute("data-stars") === "gray";   /* the results panel: greys, a background texture */
    var GREYS = [["#8a8e99", "#a3a6b0", "#6f7380", "#b6b9c1", "#7d818c", "#989ba5"], ["#c4c6cd", "#9a9da8", "#e2e3e7", "#adb0b8", "#d3d5da", "#8a8e99"]];
    var skew = night || gray ? 1 : 1.6, per = night ? 14000 : gray ? 12000 : 11000, most = night ? 120 : 110;
    var stars = [], w = 0, h = 0, raf = 0, seen = 0, last = 0;
    var px = function () { return (1 - Math.pow(1 - Math.random(), skew)) * w; };   /* skew > 1 leans to the right */
    function seed() {
      stars = [];
      var n = Math.round(Math.min(most, Math.max(30, (w * h) / per)));
      for (var i = 0; i < n; i++) {
        var glint = Math.random() < 0.24;
        stars.push({
          x: px(), y: Math.random() * h,
          r: glint ? 4.5 + Math.random() * 4 : 1 + Math.random() * 1.4,
          glint: glint, c: Math.floor(Math.random() * 6),
          base: 0.55 + Math.random() * 0.4,
          tw: 2600 + Math.random() * 3800,       /* twinkle period, ms */
          ph: Math.random() * Math.PI * 2,
          vy: 3 + Math.random() * 5              /* drift, px per second */
        });
      }
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), y0 = null;
      w = 0; h = 0;
      parts.forEach(function (p) {
        var r = p.box.getBoundingClientRect();
        if (y0 === null) y0 = r.top;
        p.top = Math.round(r.top - y0); p.h = Math.max(1, Math.round(r.height));
        w = Math.max(w, Math.round(r.width));
        p.cv.width = Math.max(1, Math.round(r.width)) * dpr; p.cv.height = p.h * dpr;
        p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        h = Math.max(h, p.top + p.h);
      });
      seed();
    }
    function draw(t) {
      var white = night || dark(), calm = still();
      parts.forEach(function (p) {
        var ctx = p.ctx;
        ctx.clearRect(0, 0, w, p.h);
        for (var i = 0; i < stars.length; i++) {
          var s = stars[i], y = s.y - p.top;
          if (y < -10 || y > p.h + 10) continue;   /* each canvas draws only its own slice of the sky */
          var a = calm ? s.base : s.base * (0.55 + 0.45 * Math.sin(t / s.tw * Math.PI * 2 + s.ph));
          ctx.globalAlpha = Math.max(0, a) * (night && !s.glint ? 0.8 : 1);
          ctx.fillStyle = gray ? GREYS[dark() ? 1 : 0][s.c % 6] : white && !s.glint ? "#ffffff" : palette[s.c % palette.length];
          ctx.beginPath();
          if (s.glint) {
            /* a four-point glint: four tapered points meeting at the centre */
            var r = s.r;
            ctx.moveTo(s.x, y - r); ctx.quadraticCurveTo(s.x, y, s.x + r, y);
            ctx.quadraticCurveTo(s.x, y, s.x, y + r); ctx.quadraticCurveTo(s.x, y, s.x - r, y);
            ctx.quadraticCurveTo(s.x, y, s.x, y - r); ctx.closePath();
          } else {
            ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
    }
    function frame(t) {
      raf = 0;
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.y -= s.vy * dt / 1000;
        if (s.y < -8) { s.y = h + 8; s.x = px(); }
      }
      draw(t);
      loop();
    }
    function loop() {
      if (raf || still() || !seen || document.hidden) { last = 0; return; }
      raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
    function refresh() { stop(); draw(performance.now()); loop(); }
    size(); draw(performance.now());
    requestAnimationFrame(function () { parts.forEach(function (p) { p.cv.classList.add("is-on"); }); });
    if ("IntersectionObserver" in window) {
      var vis = new Map();
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { vis.set(e.target, e.isIntersecting); });
        seen = 0; vis.forEach(function (v) { if (v) seen++; });
        if (seen) loop(); else stop();
      });
      parts.forEach(function (p) { io.observe(p.box); });
    } else { seen = 1; loop(); }
    if ("ResizeObserver" in window) {
      var rt, ro = new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { size(); refresh(); }, 120); });
      parts.forEach(function (p) { ro.observe(p.box); });
    }
    fields.push({ stop: stop, loop: loop, refresh: refresh });
  });
  if (!fields.length) return;
  document.addEventListener("visibilitychange", function () { fields.forEach(function (f) { if (document.hidden) f.stop(); else f.loop(); }); });
  var all = function () { readPalette(); fields.forEach(function (f) { f.refresh(); }); };
  new MutationObserver(all).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-cvd"] });
  if (window.matchMedia) { var mq = matchMedia("(prefers-reduced-motion: reduce)"); if (mq.addEventListener) mq.addEventListener("change", all); }
})();
