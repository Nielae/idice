/* iDICE prototype behaviour. No libraries. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  /* ---- Page opening -------------------------------------------------------
     The small script in the page head adds "is-held" before anything paints, which keeps the page's opening out of
     sight. This file lets it go once the headline is split and the fonts are in (400ms at most), and the parts then
     arrive one after another (see "On-load sequence" in site.css). Add ?loading=slow to see the wait. */
  var slow = params.get("loading") === "slow";
  var opened = [];   /* things that wait for the opening to start */
  function whenOpen(fn) { if (opened) opened.push(fn); else fn(); }
  function done() {
    root.classList.remove("is-held");
    var list = opened; opened = null; list.forEach(function (fn) { fn(); });
    setTimeout(function () { root.classList.add("settled"); }, 3400);   /* after the longest entrance */
  }
  function whenReady() {
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (r) { setTimeout(r, 400); });
    Promise.race([fonts, cap]).then(function () { setTimeout(done, slow ? 1600 : 0); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", whenReady);
  else whenReady();

  document.addEventListener("DOMContentLoaded", function () {
    /* ---- Test settings: text size, motion and headline font, saved in this browser ---- */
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
        bar.setAttribute("aria-label", "Settings");
        var skip = document.querySelector(".skip");
        document.body.insertBefore(bar, skip ? skip.nextSibling : document.body.firstChild);
      }
      bar.innerHTML = "";
      var msg = document.createElement("span"); msg.textContent = "Settings on: " + on.join(", ") + ".";
      var change = document.createElement("button"); change.type = "button"; change.textContent = "Change";
      change.addEventListener("click", function (e) { var b = document.querySelector("[data-set-btn]"); if (b && b.offsetWidth) { e.stopPropagation(); b.click(); } else { var m = document.querySelector("[data-set-open]"); if (m) { e.stopPropagation(); m.click(); } } });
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
    /* Two forms can hold the settings: the settings menu in the header (every page) and, where a page has one, a settings form.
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
      /* Fullscreen. A browser ends a page's fullscreen as soon as that page is replaced, so while it is on, the next
         pages open in a frame that covers this one and this one stays loaded underneath (it is also what Back returns to).
         The address bar, title and history follow the frame. After fullscreen ends, the next link loads normally.
         F11 is the browser's own fullscreen: pages can see it but not end it, so the button names the key instead.
         The button stays hidden where the browser has no fullscreen for pages (Safari on iPhone). */
      var fsHost = window;   /* the window that is fullscreen: this one, or the one whose frame we are in */
      try { if (window.parent !== window && window.parent.idiceShell && window.frameElement) fsHost = window.parent; } catch (err) {}
      var fsDoc = fsHost.document, fsBtn = setPanel.querySelector("[data-fullscreen]"), framed = fsHost !== window;
      if (fsBtn && fsDoc.fullscreenEnabled && fsDoc.documentElement.requestFullscreen) {
        var fsMode = matchMedia("(display-mode: fullscreen)"), isMac = /Mac/.test(navigator.platform);
        var fsLabel = function () {
          var key = !fsDoc.fullscreenElement && fsMode.matches && !isMac;
          fsBtn.disabled = key;
          fsBtn.textContent = key ? "Press F11 to exit fullscreen" : fsDoc.fullscreenElement ? "Exit fullscreen" : "Fullscreen";
        };
        fsBtn.hidden = false;
        fsLabel();
        fsBtn.addEventListener("click", function () {
          var p = fsDoc.fullscreenElement ? fsDoc.exitFullscreen() : fsDoc.documentElement.requestFullscreen();
          if (p && p.catch) p.catch(fsLabel);
        });
        fsDoc.addEventListener("fullscreenchange", fsLabel);
        if (fsMode.addEventListener) fsMode.addEventListener("change", fsLabel);
        if (framed) window.addEventListener("pagehide", function () { fsDoc.removeEventListener("fullscreenchange", fsLabel); });

        var shell = null, hushed = [];
        var openShell = function (url, push) {
          if (shell) { shell.contentWindow.location.href = url; return; }
          if (push) history.pushState({ idiceShell: true }, "", url);
          var f = shell = document.createElement("iframe"), homeTitle = document.title;
          f.className = "fs-shell";
          f.homeTitle = homeTitle;
          var follow = function () {
            try {
              var w = f.contentWindow;
              if (w.location.href === "about:blank") return false;
              if (w.document.readyState === "loading") return false;
              document.title = f.title = w.document.title;
              history.replaceState({ idiceShell: true }, "", w.location.href);
              return true;
            } catch (err) { return true; }
          };
          /* show the frame once its page can paint, so there is no blank moment */
          var wait = setInterval(function () {
            if (shell !== f) { clearInterval(wait); return; }
            if (!follow()) return;
            clearInterval(wait);
            hushed = Array.prototype.filter.call(document.body.children, function (el) { return el !== f && !el.inert; });
            hushed.forEach(function (el) { el.inert = true; });
            root.classList.add("has-shell");
            f.focus();
          }, 40);
          f.addEventListener("load", function () { if (shell === f) follow(); });
          f.src = url;
          document.body.appendChild(f);
        };
        var closeShell = function () {
          if (!shell) return;
          document.title = shell.homeTitle;
          root.classList.remove("has-shell");
          hushed.forEach(function (el) { el.inert = false; });
          hushed = [];
          shell.remove();
          shell = null;
        };
        if (!framed) {
          window.idiceShell = true;
          var homePath = location.pathname;
          window.addEventListener("popstate", function (e) {
            var inShell = !!(e.state && e.state.idiceShell);
            if (!inShell) {
              closeShell();
              /* after a refresh this page is no longer the one the history started on */
              if (location.pathname !== homePath) location.reload();
            } else if (!shell && location.pathname !== homePath) openShell(location.href, false);
          });
          window.addEventListener("submit", function (e) {
            var fm = e.target;
            if (e.defaultPrevented || !fsDoc.fullscreenElement || fm.method !== "get") return;
            e.preventDefault();
            openShell(fm.action.split("?")[0] + "?" + new URLSearchParams(new FormData(fm)), true);
          });
        }
        /* on window, so it runs after every other click handler and leaves alone the links they have dealt with */
        window.addEventListener("click", function (e) {
          var a = e.target.closest && e.target.closest("a[href]");
          if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          if (a.hasAttribute("download") || (a.target && a.target !== "_self") || !/^http/.test(a.protocol)) return;
          if (a.getAttribute("href").charAt(0) === "#") return;
          if (a.pathname === location.pathname && a.search === location.search && a.origin === location.origin && a.hash) return;
          var ours = a.origin === location.origin, full = !!fsDoc.fullscreenElement;
          if (framed && !(ours && full)) { e.preventDefault(); fsHost.location.href = a.href; }
          else if (!framed && ours && full) { e.preventDefault(); openShell(a.href, true); }
        });
      }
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
      if (h.parentNode.classList.contains("seq")) h.parentNode.style.setProperty("--words", Math.min(h.children.length, 10));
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

    /* Motion can be switched while the page is open (settings panel, or the device's own setting), so anything that keeps moving
       listens for it instead of reading it once. fn(true) when motion should stop, fn(false) when it may move again. */
    function calmNow() { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; }
    function onCalm(fn) {
      var was = calmNow(), check = function () { var c = calmNow(); if (c !== was) { was = c; fn(c); } };
      new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
      var mq = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)"); if (mq && mq.addEventListener) mq.addEventListener("change", check);
    }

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
      var stopped = calmNow(), byMotion = stopped;   /* byMotion: stopped by the motion setting, not by the visitor, so it may start again */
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
        stopped = !stopped; byMotion = false;
        hold();
        if (!stopped) restart(rings[now]);   /* play: a fresh 8 seconds */
      });
      onCalm(function (calm) {
        if (calm && !stopped) { stopped = byMotion = true; hold(); }
        else if (!calm && byMotion) { stopped = byMotion = false; hold(); restart(rings[now]); }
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
      var paused = false, pausedByMotion = false, stripBtn = document.querySelector(".backers-toggle");
      var setPaused = function (v) {
        paused = v;
        if (stripBtn) { stripBtn.classList.toggle("is-paused", v); stripBtn.setAttribute("aria-label", v ? "Play the moving logos" : "Pause the moving logos"); }
      };
      if (stripBtn) {
        stripBtn.hidden = false;   /* only offered when the strip actually moves */
        stripBtn.addEventListener("click", function () { pausedByMotion = false; setPaused(!paused); });
      }
      onCalm(function (calm) {
        if (calm && !paused) { pausedByMotion = true; setPaused(true); }
        else if (!calm && pausedByMotion) { pausedByMotion = false; setPaused(false); }
      });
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
      /* Wrap each word of a line so it can roll on its own; numbering starts at "from" and the next number is returned.
         A lone dot or dash travels with the word before it. Markup inside the line (the money span) is kept. */
      function words(el, from) {
        var n = from, texts = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) texts.push(walk.currentNode);
        if (el.querySelector(".roll-word")) {
          el.querySelectorAll(".roll-word").forEach(function (w) { w.style.setProperty("--w", n++); });
          return n;
        }
        texts.forEach(function (t) {
          var out = document.createDocumentFragment(), at = 0;
          t.nodeValue.replace(/\S+(?:\s+[–·](?=\s))?/g, function (m, pos) {
            out.appendChild(document.createTextNode(t.nodeValue.slice(at, pos)));
            var w = document.createElement("span"); w.className = "roll-word"; w.style.setProperty("--w", n++); w.textContent = m;
            out.appendChild(w); at = pos + m.length; return m;
          });
          out.appendChild(document.createTextNode(t.nodeValue.slice(at)));
          t.parentNode.replaceChild(out, t);
        });
        return n;
      }
      /* Roll one slot to new content word by word: old words go up and out, new ones come up from below. Returns the
         next word number, so the terms follow on from the name. Content comes from this page's own data-cycle. */
      function roll(slot, html, from) {
        slot.querySelectorAll(".roll-line.is-leaving").forEach(function (n) { n.remove(); });
        var old = slot.querySelector(".roll-line"), next = document.createElement("span");
        next.className = "roll-line is-below"; next.innerHTML = html;
        if (!old) { next.className = "roll-line"; slot.textContent = ""; slot.appendChild(next); return from; }
        clearTimeout(slot._t);
        var w0 = slot.getBoundingClientRect().width;
        var end = Math.max(words(old, from), words(next, from));
        old.classList.add("is-leaving");
        slot.appendChild(next);
        slot.style.width = "";
        var w1 = slot.getBoundingClientRect().width;
        slot.style.width = w0 + "px";
        slot.style.transitionDelay = (w1 < w0 ? end * 45 + 160 : from * 45) + "ms";
        void slot.offsetWidth;
        slot.style.width = w1 + "px";
        old.classList.add("is-above");
        next.classList.remove("is-below");
        slot._t = setTimeout(function () { old.remove(); slot.style.width = ""; slot.style.transitionDelay = ""; }, end * 45 + 800);
        return end;
      }
      function show(k) {
        var it = items[k];
        roll(terms, it.terms, roll(b, it.name, 0)); line.setAttribute("href", it.href);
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
        function syncTo() {
          var c = chosen(), fraud = !!c && c.value === "fraud"; if (c && toLabel) toLabel.textContent = c.getAttribute("data-to");
          card.querySelector("[data-reply]").hidden = fraud; card.querySelector("[data-fraud]").hidden = !fraud;
        }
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
        f.querySelector('input[name="topic"]:checked').dispatchEvent(new Event("change", { bubbles: true }));
      }
      function pick(card, topic) {
        if (card.classList.contains("is-sent")) return;
        /* a general link must not inherit a fraud report's address from an earlier visit to this window */
        if (!topic) { if (card.querySelector('input[name="topic"]:checked').value !== "fraud") return; topic = "question"; }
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

    /* When the tabs do not fit the width, they become pills on one row that scrolls sideways. The row fades at whichever
       end has more, and the open tab is kept in view. */
    function tabEnds(bar) {
      bar.classList.toggle("more-left", bar.scrollLeft > 4);
      bar.classList.toggle("more-right", bar.scrollLeft < bar.scrollWidth - bar.clientWidth - 4);
    }
    function fitTabs(bar) {
      if (!bar.dataset.fit) { bar.dataset.fit = "1"; bar.addEventListener("scroll", function () { tabEnds(bar); }, { passive: true }); }
      var was = bar.classList.contains("is-pills"), at = bar.scrollLeft, mine = bar.getAttribute("data-open");
      bar.classList.remove("is-pills");
      var pills = bar.scrollWidth > bar.clientWidth + 1;
      bar.classList.toggle("is-pills", pills);
      if (pills) {
        var t = bar.querySelector('[aria-selected="true"]');
        bar.scrollLeft = at;
        if (t && (!was || mine !== t.id)) {
          var to = Math.max(0, t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2), calm = root.getAttribute("data-motion") === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;
          bar.setAttribute("data-open", t.id); bar.scrollTo({ left: to, behavior: was && !calm ? "smooth" : "auto" });
        }
      }
      tabEnds(bar);
    }

    /* ---- Tabs (Media page) ------------------------------------------------
       Builds the tab bar from the headed panels already on the page. Left, Right, Home and End move between tabs; the
       address keeps the open tab (media.html#photos), so it can be linked to and survives a reload. */
    document.querySelectorAll("[data-tabs]").forEach(function (box) {
      var panels = Array.prototype.slice.call(box.querySelectorAll(".tab-panel"));
      var bar = document.createElement("div"); bar.className = "tab-bar"; bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", box.getAttribute("data-tabs"));
      var tabs = panels.map(function (p, i) {
        var t = document.createElement("button"); t.type = "button"; t.className = "tab"; t.id = "tab-" + p.id; t.textContent = p.getAttribute("data-tab");
        var icon = p.getAttribute("data-tab-icon");
        if (icon) { var ic = document.createElement("span"); ic.className = "ic ic-" + icon; ic.setAttribute("aria-hidden", "true"); t.classList.add("has-ic"); t.insertBefore(ic, t.firstChild); }
        t.setAttribute("role", "tab"); t.setAttribute("aria-controls", p.id);
        p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", t.id);
        if (!p.querySelector("a[href], button:not([hidden])")) p.tabIndex = 0;
        var h = p.querySelector(".head h2, .comp-head h2"); if (h) h.className = "vh";   /* the tab names the panel; the heading stays for screen readers */
        t.addEventListener("click", function () { open(i, true); });
        bar.appendChild(t); return t;
      });
      var now = -1;
      function line() { fitTabs(bar); var t = tabs[now]; bar.style.setProperty("--x", t.offsetLeft); bar.style.setProperty("--w", t.offsetWidth); }
      function open(i, mine) {
        if (i === now) return;
        now = i;
        tabs.forEach(function (t, n) { t.setAttribute("aria-selected", String(n === i)); t.tabIndex = n === i ? 0 : -1; panels[n].hidden = n !== i; panels[n].classList.toggle("is-new", !!mine && n === i); });
        line();
        if (mine) history.replaceState(null, "", "#" + panels[i].id);
      }
      bar.addEventListener("keydown", function (e) {
        var to = { ArrowRight: (now + 1) % tabs.length, ArrowLeft: (now + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); open(to, true); tabs[to].focus();
      });
      function fromAddress() { var i = panels.findIndex(function (p) { return "#" + p.id === location.hash; }); return i; }
      box.insertBefore(bar, box.firstChild); box.classList.add("is-on");
      open(Math.max(0, fromAddress()), false);
      window.addEventListener("hashchange", function () { var i = fromAddress(); if (i > -1) { open(i, false); box.scrollIntoView({ block: "start" }); } });
      if ("ResizeObserver" in window) new ResizeObserver(line).observe(bar);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(line);
    });

    /* ---- News page --------------------------------------------------------
       The list is already in the page. This adds the type tabs, the search and the page numbers. The address
       keeps the choice (news.html?t=launch&q=fund&page=2), so it can be shared; Back and Forward step through it. */
    document.querySelectorAll("[data-news]").forEach(function (box) {
      var get = function (q) { return box.querySelector(q); };
      var list = get(".news-list"), cards = Array.prototype.slice.call(list.children), bar = get(".tab-bar");
      var tabs = Array.prototype.slice.call(bar.querySelectorAll(".tab")), input = get("#news-q"), count = get("[data-news-count]"), pager = get(".pager");
      var panel = get("#news-panel"), none = get(".news-none"), results = get(".news-results"), clear = get(".news-clear"), wider = get("[data-news-wider]"), size = +box.getAttribute("data-page") || 7, page = 1, type = "", query = "", base = document.title, typing;
      panel.setAttribute("role", "tabpanel");
      function line() { fitTabs(bar); var t = tabs.find(function (x) { return x.getAttribute("aria-selected") === "true"; }); if (t) { bar.style.setProperty("--x", t.offsetLeft); bar.style.setProperty("--w", t.offsetWidth); } }
      function read() {
        var p = new URLSearchParams(location.search), t = p.get("t") || "";
        type = tabs.some(function (x) { return x.getAttribute("data-type") === t; }) ? t : "";   /* an unknown type shows everything */
        query = (p.get("q") || "").trim(); input.value = query; page = Math.max(1, parseInt(p.get("page"), 10) || 1);
      }
      function link(n) {
        var p = new URLSearchParams(location.search);
        if (type) p.set("t", type); else p.delete("t");
        if (query) p.set("q", query); else p.delete("q");
        if (n > 1) p.set("page", n); else p.delete("page");
        return location.pathname + (p.toString() ? "?" + p : "");
      }
      function address(push) { history[push ? "pushState" : "replaceState"](null, "", link(page)); }
      function pages(total) {
        pager.hidden = total < 2;
        var ul = pager.querySelector("ul"), prev = pager.querySelector(".is-prev"), next = pager.querySelector(".is-next");
        ul.textContent = "";
        for (var n = 1; n <= total; n++) {
          var li = document.createElement("li"), a = document.createElement("a");
          a.href = link(n); a.textContent = n; a.setAttribute("aria-label", "Page " + n); if (n === page) a.setAttribute("aria-current", "page");
          li.appendChild(a); ul.appendChild(li);
        }
        prev.hidden = page === 1; prev.href = link(page - 1); next.hidden = page === total; next.href = link(page + 1);
      }
      /* ---- Search. Every word must start a word somewhere in the story (so "ai" does not find "training"); a plural finds
         the singular and 50000 finds 50,000. Best match first: title, then category and figures, then summary, then the story itself. */
      var PER = 10, tabNames = tabs.map(function (t) { return t.textContent; });
      var stories = cards.map(function (c, i) {
        return { card: c, type: c.getAttribute("data-type"), i: i, title: c.querySelector(".ncard-title a").textContent, sum: c.querySelector(".ncard-sum").textContent,
                 find: c.getAttribute("data-find") || "", body: (c.getAttribute("data-body") || "").split(" | ") };
      });
      function terms(q) {
        var all = q.toLowerCase().replace(/[\u2018\u2019]/g, "'").split(/[^a-z0-9\u00c0-\u024f,.']+/).map(function (w) { return w.replace(/^[,.']+|[,.']+$/g, "").replace(/'s$/, ""); }).filter(Boolean);
        var real = all.filter(function (w) { return !/^(a|an|and|the|of|for|to|in|on|is|are|how|what|who|when|do|does|i|with|by)$/.test(w); });
        if (real.length) all = real;
        var long = all.filter(function (w) { return w.length > 1; }); if (long.length) all = long;
        return all.map(function (w) {
          if (w.length < 3 && /^[a-z]+$/.test(w)) return w + "(?![A-Za-z0-9])";   /* two letters must be the whole word */
          if (/^[\d,.]+$/.test(w)) return w.replace(/,/g, "").split("").map(function (d) { return d === "." ? "\\." : d; }).join(",?");
          if (w.length > 3 && /[^s]s$/.test(w)) w = w.slice(0, -1) + "s?";
          return w.replace(/\./g, "\\.").replace(/e/g, "[e\u00e8\u00e9]");
        });
      }
      function rx(t, flags) { return new RegExp("(^|[^A-Za-z0-9\\u00c0-\\u024f])(" + t + ")", flags || "i"); }
      function look(q) {
        var T = terms(q); if (!T.length) return { hits: [], terms: T, some: false };
        var phrase = q.toLowerCase();
        var scored = stories.map(function (s) {
          var found = 0, pts = s.title.toLowerCase().indexOf(phrase) > -1 ? 20 : 0;
          T.forEach(function (t) {
            var r = rx(t), n = (r.test(s.title) ? 10 : 0) + (r.test(s.find) ? 5 : 0) + (r.test(s.sum) ? 4 : 0) + (s.body.some(function (p) { return r.test(p); }) ? 1 : 0);
            if (n) { found++; pts += n; }
          });
          return { s: s, found: found, pts: pts };
        });
        var all = scored.filter(function (x) { return x.found === T.length; }), some = !all.length && T.length > 1;
        if (some) all = scored.filter(function (x) { return x.found; });   /* nothing has every word: offer the closest */
        all.sort(function (a, b) { return b.found - a.found || b.pts - a.pts || a.s.i - b.s.i; });
        return { hits: all.map(function (x) { return x.s; }), terms: T, some: some };
      }
      /* the words that matched, marked; built from text nodes, so nothing typed is ever read as HTML */
      function mark(el, text, T) {
        var r = rx(T.join("|"), "gi"), at = 0, m; el.textContent = "";
        while ((m = r.exec(text))) {
          var a = m.index + m[1].length; if (!m[2]) { r.lastIndex++; continue; }
          el.appendChild(document.createTextNode(text.slice(at, a)));
          var k = document.createElement("mark"); k.textContent = m[2]; el.appendChild(k); at = a + m[2].length; r.lastIndex = at;
        }
        el.appendChild(document.createTextNode(text.slice(at)));
      }
      /* the summary if it has a match, otherwise the passage in the story that has most of them */
      function passage(s, T) {
        var score = function (p) { return T.filter(function (t) { return rx(t).test(p); }).length; };
        var best = s.sum, n = score(s.sum); s.body.forEach(function (p) { if (score(p) > n) { best = p; n = score(p); } });
        if (best.length < 190) return best;
        var m = rx(T.join("|")).exec(best), a = Math.max(0, (m ? m.index : 0) - 70); if (a) a = best.indexOf(" ", a) + 1;
        var z = Math.min(best.length, a + 180); if (z < best.length) z = best.lastIndexOf(" ", z);
        return (a ? "\u2026 " : "") + best.slice(a, z) + (z < best.length ? " \u2026" : "");
      }
      function result(s, T) {
        var li = s.card.cloneNode(true); li.hidden = false; li.className = "ncard is-result";
        ["data-type", "data-find", "data-body"].forEach(function (a) { li.removeAttribute(a); });
        var go = li.querySelector(".ncard-go"); if (go) go.remove();
        li.querySelectorAll("img").forEach(function (i) { i.sizes = "200px"; i.loading = "lazy"; });
        mark(li.querySelector(".ncard-title a"), s.title, T); mark(li.querySelector(".ncard-sum"), passage(s, T), T);
        return li;
      }
      function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
      function drawSearch() {
        var got = query ? look(query) : null, hits = got ? got.hits.filter(function (s) { return !type || s.type === type; }) : [];
        box.classList.toggle("is-searching", !!query); clear.hidden = !query; results.hidden = !hits.length; get("[data-news-intro]").hidden = !!query;
        tabs.forEach(function (t, i) {
          var k = t.getAttribute("data-type"), n = got ? got.hits.filter(function (s) { return !k || s.type === k; }).length : 0;
          t.textContent = tabNames[i];
          if (got) { var b = document.createElement("span"); b.className = "tab-n"; b.textContent = n; t.append(b); t.setAttribute("aria-label", tabNames[i] + ", " + plural(n, "result")); } else t.removeAttribute("aria-label");
        });
        if (!got) { results.textContent = ""; return null; }
        var total = Math.max(1, Math.ceil(hits.length / PER)); page = Math.min(page, total);
        results.textContent = ""; hits.slice((page - 1) * PER, page * PER).forEach(function (s) { results.appendChild(result(s, got.terms)); });
        var where = type ? " in " + tabNames[tabs.findIndex(function (t) { return t.getAttribute("data-type") === type; })] : "", q = "\u201c" + query + "\u201d";
        count.textContent = !hits.length ? "No results for " + q + where : got.some ? "No story has every word in " + q + ". " + (hits.length === 1 ? "This one is close" : "These are the closest") + where + "." : plural(hits.length, "result") + " for " + q + where;
        none.hidden = hits.length > 0; list.hidden = true;
        var others = got.hits.length;
        wider.hidden = !others; wider.textContent = others === 1 ? "See the 1 result in all news" : "See all " + others + " results";
        get("[data-news-none]").textContent = others ? "Nothing in this category" : "Nothing matches that search";
        get("[data-news-tip]").textContent = others ? "Other news does match." : "Check the spelling, or search for a fund, a place or a partner.";
        get(".news-try").hidden = !!others;
        return total;
      }
      function draw(mine) {
        var found = drawSearch(), hits = cards.filter(function (c) { return !type || c.getAttribute("data-type") === type; });
        /* only the first page of All has a large story; it sits above the full rows, so that page holds one more */
        var big = type ? 0 : 1, total = Math.max(1, Math.ceil((hits.length - big) / (size - 1))); if (!found) page = Math.min(page, total);
        var from = page === 1 ? 0 : big + (page - 1) * (size - 1), to = big + page * (size - 1);
        cards.forEach(function (c) { var i = hits.indexOf(c); c.hidden = i < from || i >= to; c.classList.toggle("is-lead", i === 0 && page === 1 && !type); });
        tabs.forEach(function (t) {
          var on = t.getAttribute("data-type") === type;
          t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
          if (on) {
            panel.setAttribute("aria-labelledby", t.id); get("[data-news-intro]").textContent = t.getAttribute("data-intro");
            document.title = query ? "Search: " + query + " | " + base : type ? t.textContent + " | " + base : base;
          }
        });
        if (found) { pages(found); if (mine) { results.classList.remove("is-new"); void results.offsetWidth; results.classList.add("is-new"); } line(); return; }
        count.textContent = hits.length + (hits.length === 1 ? " story" : " stories");
        none.hidden = true; list.hidden = false; pages(total);
        /* a card that was hidden restarts its colour drift: put every category back on the page's clock, so they change together */
        if (list.getAnimations) list.querySelectorAll(".ncard-meta > span").forEach(function (k) { k.getAnimations().forEach(function (x) { x.startTime = 0; }); });
        if (mine) { list.classList.remove("is-new"); void list.offsetWidth; list.classList.add("is-new"); }
        line();
      }
      function pick(t) { if (t.getAttribute("data-type") === type && page === 1) return; type = t.getAttribute("data-type"); page = 1; address(true); draw(true); }
      tabs.forEach(function (t) { t.addEventListener("click", function () { pick(t); }); });
      bar.addEventListener("keydown", function (e) {
        var now = tabs.indexOf(document.activeElement), n = tabs.length;
        var to = { ArrowRight: (now + 1) % n, ArrowLeft: (now + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (now < 0 || to === undefined) return;
        e.preventDefault(); pick(tabs[to]); tabs[to].focus();
      });
      function search() { clearTimeout(typing); query = input.value.trim(); page = 1; address(false); draw(false); }
      input.addEventListener("input", function () { clearTimeout(typing); typing = setTimeout(search, 180); });
      input.form.addEventListener("submit", function (e) { e.preventDefault(); search(); });
      function wipe() { clearTimeout(typing); query = ""; input.value = ""; page = 1; address(true); draw(true); input.focus(); }
      clear.addEventListener("click", wipe);
      input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.preventDefault(); wipe(); } });
      wider.addEventListener("click", function () { type = ""; page = 1; address(true); draw(true); tabs[0].focus({ preventScroll: true }); });
      get(".news-try").addEventListener("click", function (e) {
        var a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault(); type = ""; query = input.value = a.textContent; page = 1; address(true); draw(true); input.focus({ preventScroll: true });
      });
      pager.addEventListener("click", function (e) {
        var a = e.target.closest("a");
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   /* opening a page in a new tab still works */
        e.preventDefault();
        page = Math.max(1, parseInt(new URL(a.href).searchParams.get("page"), 10) || 1); address(true); draw(true);
        box.scrollIntoView({ block: "start" });
        var c = query ? results.firstElementChild : cards.filter(function (x) { return !x.hidden; })[0]; if (c) c.querySelector("a").focus({ preventScroll: true });
      });
      window.addEventListener("popstate", function () { read(); draw(true); });
      get(".news-tools").hidden = false; get(".news-say").hidden = false;
      read(); draw(false);
      if ("ResizeObserver" in window) new ResizeObserver(line).observe(bar);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(line);
    });

    /* ---- Scroll reveal (lists only) -------------------------------------- */
    /* Blocks that reveal on scroll. Anything in a first-screen sequence, or that the visitor
       operates (the finder, the eligibility check), is left alone. */
    document.querySelectorAll(".head, .faq, .facts, .checks, .docs, .contact, .prose, .backers .wrap, section > .wrap > .chips, .two > .notice, .block > .notice").forEach(function (el) {
      if (el.closest(".seq, .seq-late, [data-tabs], .check, .verdict, .close, [data-finder], .apply-panel, form")) return;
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
      /* blocks already on the first screen wait for the page's opening, then follow it; the rest reveal on scroll */
      whenOpen(function () {
        groups.forEach(function (g) {
          if (g.getBoundingClientRect().top < window.innerHeight * 0.88) setTimeout(function () { io.observe(g); }, 650);
          else io.observe(g);
        });
      });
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
    document.querySelectorAll("[data-check]").forEach(function (check) {
      var all = function (q, from) { return Array.prototype.slice.call((from || check).querySelectorAll(q)); };
      var qs = all("[data-q]"), passes = all("[data-pass]"), nexts = all("[data-next]");
      var fail = check.querySelector("[data-fail]"), reasons = check.querySelector("[data-reasons]"), say = check.querySelector("[data-verdict-say]");
      var answer = function (key) { var c = check.querySelector('input[name="' + key + '"]:checked'); return c ? c.value : null; };
      var judge = function (mine) {
        var was = all(".verdict").filter(function (v) { return !v.hidden; })[0];
        qs.forEach(function (q) { var w = q.getAttribute("data-when"); if (w) q.hidden = answer(w.split("=")[0]) !== w.split("=")[1]; });
        var asked = qs.filter(function (q) { return !q.hidden; }), shown = null, missed = [], picked = "";
        var done = asked.every(function (q) { return answer(q.getAttribute("data-q")); });
        asked.forEach(function (q) {
          var v = answer(q.getAttribute("data-q"));
          if (v === "no") missed.push(q);
          if (q.hasAttribute("data-picks")) picked = v;
        });
        if (done) shown = missed.length ? fail : passes.filter(function (p) { return p.getAttribute("data-pass") === picked; })[0];
        passes.concat(fail).forEach(function (v) { v.hidden = v !== shown; });
        if (!shown) { say.textContent = ""; return; }
        var why = missed.map(function (q) { return q.getAttribute("data-why"); });
        if (missed.length) {
          reasons.textContent = "";
          why.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; reasons.appendChild(li); });
          var keys = missed.map(function (q) { return q.getAttribute("data-q"); });
          var first = nexts.filter(function (n) { return keys.indexOf(n.getAttribute("data-next")) > -1; })[0];
          nexts.forEach(function (n) { n.hidden = n !== first; });
        }
        /* the result appears below the questions; screen readers hear it once, here */
        say.textContent = "Result: " + shown.querySelector("h3").textContent + ". " + (missed.length ? why.join(" ") : shown.querySelector(".notice p").textContent) + " Your next steps are below.";
        if (mine && shown !== was) {
          var calm = root.getAttribute("data-motion") === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;
          shown.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
        }
      };
      check.addEventListener("change", function () { judge(true); });
      /* A link can choose an answer (?need=boi). ?check=yes and ?check=no show each result for review. */
      var preset = params.get("check");
      qs.forEach(function (q, i) {
        var key = q.getAttribute("data-q"), v = params.get(key), boxes = all("input", q);
        if (!v && (preset === "yes" || preset === "no")) v = q.hasAttribute("data-picks") ? boxes[0].value : preset === "no" && i !== 1 ? "no" : "yes";
        boxes.forEach(function (b) { if (b.value === v && !answer(key)) b.checked = true; });
      });
      judge(false);
      /* going Back, the browser puts the answers back after this has run, so look again */
      window.addEventListener("pageshow", function () { judge(false); });
    });

    /* ---- Skills to Jobs: pick a state, get that zone's form ---------------- */
    document.querySelectorAll("[data-zone-pick]").forEach(function (box) {
      var sel = box.querySelector("select"), got = box.querySelector("[data-zone-got]");
      function q(n) { return box.querySelector("[data-zone-" + n + "]"); }
      function show() {
        var link = sel.value && document.querySelector('.zones [data-zone="' + sel.value + '"]');
        document.querySelectorAll(".zones [data-zone]").forEach(function (a) { a.classList.toggle("is-mine", a === link); });
        got.hidden = !link;
        q("say").textContent = "";
        if (!link) return;
        var state = sel.options[sel.selectedIndex].text, zone = link.querySelector("b").textContent;
        q("state").textContent = state; q("name").textContent = zone;
        q("btn").textContent = "Open the form"; q("go").href = link.href;
        q("say").textContent = state + " is in the " + zone + " zone. The button to open its form is next.";
      }
      sel.addEventListener("change", show);
      window.addEventListener("pageshow", show);
    });
  });
})();

/* ---- Stars in the "Three areas of work" icon boxes ----
   While a card is hovered or has keyboard focus, a few of the hero's stars drift up behind its icon. Each box gets a
   small canvas the first time it is needed; nothing runs otherwise. With reduced motion the stars appear and hold still. */
(function () {
  var root = document.documentElement;
  document.querySelectorAll(".comps .comp-card").forEach(function (card) {
    var box = card.querySelector(".choice-ic"), cv, ctx, stars, w, h, raf = 0, last = 0, on = false, off, colours;
    if (!box || !box.animate) return;
    function still() { return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || root.getAttribute("data-motion") === "reduce"; }
    function make() {
      cv = document.createElement("canvas"); cv.className = "ic-stars"; cv.setAttribute("aria-hidden", "true"); box.insertBefore(cv, box.firstChild); ctx = cv.getContext("2d");
    }
    function seed() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), cs = getComputedStyle(root);
      w = box.clientWidth; h = box.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      colours = [1, 2, 4, 6, 7, 1].map(function (n) { return cs.getPropertyValue("--mc-" + n).trim() || "#fff"; });
      stars = [];
      for (var i = 0; i < 16; i++) {
        var glint = i % 3 === 0;
        /* spread over a loose grid, so no corner is empty */
        stars.push({ x: ((i % 4) + Math.random()) * w / 4, y: (Math.floor(i / 4) + Math.random()) * h / 4, r: glint ? 2.4 + Math.random() * 1.4 : 0.55 + Math.random() * 0.5,
          glint: glint, c: Math.floor(Math.random() * 6), base: 0.6 + Math.random() * 0.4, tw: 1400 + Math.random() * 1800, ph: Math.random() * 6.28, vy: 4 + Math.random() * 6 });
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      stars.forEach(function (s) {
        ctx.globalAlpha = still() ? s.base : s.base * (0.55 + 0.45 * Math.sin(t / s.tw * 6.28 + s.ph));
        ctx.fillStyle = s.glint ? colours[s.c] : "#fff"; ctx.beginPath();
        if (s.glint) { var r = s.r, x = s.x, y = s.y; ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); }
        else ctx.arc(s.x, s.y, s.r, 0, 6.283);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    function frame(t) {
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      stars.forEach(function (s) { s.y -= s.vy * dt / 1000; if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; } });
      draw(t); raf = requestAnimationFrame(frame);
    }
    function start() {
      if (on) return;
      on = true; clearTimeout(off); if (!cv) make(); if (!raf) { seed(); draw(0); }
      requestAnimationFrame(function () { if (on) cv.classList.add("is-on"); });
      if (!still() && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    }
    function stop() {
      if (card.matches(":focus-visible") || card.matches(":hover")) return;
      on = false; cv && cv.classList.remove("is-on");
      off = setTimeout(function () { cancelAnimationFrame(raf); raf = 0; }, 600);   /* keep drifting while they fade */
    }
    card.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") start(); });
    card.addEventListener("pointerleave", function () { requestAnimationFrame(stop); });
    card.addEventListener("focus", function () { if (card.matches(":focus-visible")) start(); });
    card.addEventListener("blur", function () { requestAnimationFrame(stop); });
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

/* ---- Apply: stars fly out on hover ----
   On hover (mouse only) a ring of small stars leaves the button's edge in every direction, then a light trickle keeps
   going while the pointer stays. Same dots, four-point glints and iDICE colours as the hero's field. They start at
   the edge, so they never cross the word. Off with reduced motion and Higher contrast. */
(function () {
  var btn = document.querySelector(".head-apply"), root = document.documentElement;
  if (!btn || !btn.animate || !window.matchMedia) return;
  var fine = matchMedia("(hover: hover) and (pointer: fine)"), less = matchMedia("(prefers-reduced-motion: reduce)");
  var off = function () { return !fine.matches || less.matches || root.getAttribute("data-motion") === "reduce" || root.getAttribute("data-contrast") === "more"; };
  var layer = null, timer = 0, live = 0, turn = 0, colours = [];
  function star(angle, delay) {
    if (live > 48) return;
    var r = btn.getBoundingClientRect(), dx = Math.cos(angle), dy = Math.sin(angle);
    /* where a line from the centre at this angle meets the button's edge */
    var k = Math.min((r.width / 2) / Math.max(Math.abs(dx), 0.001), (r.height / 2) / Math.max(Math.abs(dy), 0.001)) - 3;
    var x0 = r.left + r.width / 2 + dx * k, y0 = r.top + r.height / 2 + dy * k, go = 22 + Math.random() * 38;
    var el = document.createElement("i"), glint = Math.random() < 0.35, size = glint ? 0.7 + Math.random() * 0.6 : 1;
    if (glint) el.className = "is-glint"; else el.style.setProperty("--s", (2.5 + Math.random() * 2.5).toFixed(1) + "px");
    el.style.background = colours[Math.floor(Math.random() * colours.length)];
    layer.appendChild(el); live++;
    var at = function (d, s, a) { return "translate(" + (x0 + dx * d).toFixed(1) + "px," + (y0 + dy * d).toFixed(1) + "px) rotate(" + a + "deg) scale(" + s.toFixed(2) + ")"; };
    var spin = glint ? (Math.random() < 0.5 ? -45 : 45) : 0;
    /* one long, even glide outwards (ease-out sine), with its own slow fade up and away */
    var time = { duration: 1700 + Math.random() * 800, delay: delay, fill: "both" };
    el.animate([
      { opacity: 0, easing: "ease-in-out" }, { opacity: 0.9, offset: 0.28, easing: "ease-in-out" },
      { opacity: 0.8, offset: 0.5, easing: "ease-in-out" }, { opacity: 0 }
    ], time);
    var run = el.animate([{ transform: at(0, size * 0.7, 0) }, { transform: at(go, size * 0.85, spin) }],
      { duration: time.duration, delay: delay, fill: "both", easing: "cubic-bezier(0.39, 0.575, 0.565, 1)" });
    run.onfinish = run.oncancel = function () { el.remove(); live--; };
  }
  function start() {
    if (off() || timer) return;
    if (!layer) { layer = document.createElement("div"); layer.className = "ap-burst"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    var cs = getComputedStyle(root);
    colours = [1, 2, 4, 5, 6, 7].map(function (n) { return cs.getPropertyValue("--mc-" + n).trim() || "#f97316"; });
    var n = 16, from = Math.random() * Math.PI * 2;
    for (var i = 0; i < n; i++) star(from + (i + (Math.random() - 0.5) * 0.6) / n * Math.PI * 2, Math.random() * 320);
    /* the trickle steps round by the golden angle, so it keeps covering every side */
    timer = setInterval(function () { turn += 2.39996; star(turn, 0); }, 190);
  }
  function stop() { clearInterval(timer); timer = 0; }
  btn.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") start(); });
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("click", stop);
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
})();

/* ---- Home, open calls: the highlight takes turns ----
   Every 8s the charcoal highlight moves to the next card, so no fund looks like the main one. It holds while the
   pointer or keyboard focus is on the cards, while they are off screen and while the tab is hidden. With reduced motion
   nothing moves, so no card is highlighted at all and the three read as equals. */
(function () {
  var list = document.querySelector(".funds-lead:not(.is-even)"), root = document.documentElement;
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll(".fund"));
  if (cards.length < 2) return;
  var at = Math.max(0, cards.findIndex(function (c) { return c.classList.contains("is-lead"); }));
  var timer = 0, fade = 0, over = false, seen = !("IntersectionObserver" in window);
  var less = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var still = function () { return less.matches || root.getAttribute("data-motion") === "reduce"; };
  function mark(n) { cards.forEach(function (c, i) { c.classList.toggle("is-lead", i === n); }); }
  function turn() {
    list.classList.add("is-turning");
    at = (at + 1) % cards.length; mark(at);
    clearTimeout(fade); fade = setTimeout(function () { list.classList.remove("is-turning"); }, 540);
  }
  function run() {
    clearInterval(timer); timer = 0;
    mark(still() ? -1 : at);
    if (!still() && !over && seen && !document.hidden && !list.contains(document.activeElement)) timer = setInterval(turn, 8000);
  }
  list.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { over = true; run(); } });
  list.addEventListener("pointerleave", function () { over = false; run(); });
  list.addEventListener("focusin", run);
  list.addEventListener("focusout", function () { setTimeout(run, 0); });
  document.addEventListener("visibilitychange", run);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; run(); }, { threshold: 0.25 }).observe(list);
  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  if (less.addEventListener) less.addEventListener("change", run);
  run();
})();
