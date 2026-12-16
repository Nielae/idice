"use client";
import { useEffect, useRef, type RefObject } from "react";
import { isCalm } from "@/lib/motion";

/** A sprinkle of star-like particles behind a section. They twinkle, drift up very slowly, take the iDICE colours, stop while off
 *  screen, and hold still with reduced motion. The closing band and the footer share one sky, so stars pass between them with no seam. */
type Look = "hero" | "gray" | "night";
type Star = { x: number; y: number; r: number; glint: boolean; c: number; base: number; tw: number; ph: number; vy: number };
const GREYS = [["#8a8e99", "#a3a6b0", "#6f7380", "#b6b9c1", "#7d818c", "#989ba5"], ["#c4c6cd", "#9a9da8", "#e2e3e7", "#adb0b8", "#d3d5da", "#8a8e99"]];
export const starColours = (which = [1, 2, 4, 5, 6, 7]) => { const cs = getComputedStyle(document.documentElement); return which.map((n) => cs.getPropertyValue(`--mc-${n}`).trim() || "#f97316"); };

/** One star: a dot, or a four-point glint whose points meet at its centre. */
export function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, glint: boolean) {
  ctx.beginPath();
  if (!glint) ctx.arc(x, y, r, 0, Math.PI * 2);
  else {
    ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
  }
  ctx.fill();
}

function startField(canvases: HTMLCanvasElement[], look: Look) {
  const root = document.documentElement, dark = () => root.getAttribute("data-theme") === "dark";
  const parts = canvases.map((cv) => ({ cv, ctx: cv.getContext("2d")!, box: cv.parentElement!, top: 0, h: 0 }));
  const skew = look === "hero" ? 1.6 : 1, per = look === "night" ? 14000 : look === "gray" ? 12000 : 11000, most = look === "night" ? 120 : 110;
  let stars: Star[] = [], palette = starColours(), w = 0, h = 0, raf = 0, last = 0, timer: ReturnType<typeof setTimeout>;
  const seen = new Set<Element>();
  const px = () => (1 - Math.pow(1 - Math.random(), skew)) * w;   // in the hero they lean to the right, towards the swirl

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), y0 = parts[0].box.getBoundingClientRect().top;
    w = h = 0;
    for (const p of parts) {
      const r = p.box.getBoundingClientRect();
      p.top = Math.round(r.top - y0); p.h = Math.max(1, Math.round(r.height)); w = Math.max(w, Math.round(r.width));
      p.cv.width = Math.max(1, Math.round(r.width)) * dpr; p.cv.height = p.h * dpr; p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      h = Math.max(h, p.top + p.h);
    }
    stars = Array.from({ length: Math.round(Math.min(most, Math.max(30, (w * h) / per))) }, () => {
      const glint = Math.random() < 0.24;
      return { x: px(), y: Math.random() * h, r: glint ? 4.5 + Math.random() * 4 : 1 + Math.random() * 1.4, glint, c: Math.floor(Math.random() * 6),
        base: 0.55 + Math.random() * 0.4, tw: 2600 + Math.random() * 3800, ph: Math.random() * Math.PI * 2, vy: 3 + Math.random() * 5 };
    });
  }
  function draw(t: number) {
    const night = look === "night", white = night || dark(), calm = isCalm();
    for (const p of parts) {
      p.ctx.clearRect(0, 0, w, p.h);
      for (const s of stars) {
        const y = s.y - p.top;
        if (y < -10 || y > p.h + 10) continue;   // each canvas draws only its own slice of the sky
        const a = calm ? s.base : s.base * (0.55 + 0.45 * Math.sin((t / s.tw) * Math.PI * 2 + s.ph));
        p.ctx.globalAlpha = Math.max(0, a) * (night && !s.glint ? 0.8 : 1);
        p.ctx.fillStyle = look === "gray" ? GREYS[dark() ? 1 : 0][s.c] : white && !s.glint ? "#fff" : palette[s.c];
        drawStar(p.ctx, s.x, y, s.r, s.glint);
      }
      p.ctx.globalAlpha = 1;
    }
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  function loop() {
    if (raf || isCalm() || !seen.size || document.hidden) return;
    raf = requestAnimationFrame(function frame(t) {
      const dt = last ? Math.min(64, t - last) : 16; last = t;
      for (const s of stars) { s.y -= (s.vy * dt) / 1000; if (s.y < -8) { s.y = h + 8; s.x = px(); } }
      draw(t); raf = 0; loop();
    });
  }
  const refresh = () => { stop(); palette = starColours(); draw(performance.now()); loop(); };
  size(); draw(performance.now());
  requestAnimationFrame(() => parts.forEach((p) => p.cv.classList.add("is-on")));

  const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); if (seen.size) loop(); else stop(); });
  const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { size(); refresh(); }, 120); });
  const mo = new MutationObserver(refresh), hidden = () => (document.hidden ? stop() : loop()), less = window.matchMedia("(prefers-reduced-motion: reduce)");
  parts.forEach((p) => { io.observe(p.box); ro.observe(p.box); });
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-cvd"] });
  document.addEventListener("visibilitychange", hidden); less.addEventListener("change", refresh);
  return () => { stop(); clearTimeout(timer); io.disconnect(); ro.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", hidden); less.removeEventListener("change", refresh); };
}
export function Stars({ look, className }: { look: Look; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startField([ref.current!], look), [look]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
/** The shared night sky. Runs again whenever the page changes, because each page brings its own closing band (or none). */
export function useNightSky(foot: RefObject<HTMLCanvasElement | null>, page: string) {
  useEffect(() => {
    const close = document.querySelector<HTMLCanvasElement>("canvas.close-stars");
    return startField(close ? [close, foot.current!] : [foot.current!], "night");
  }, [foot, page]);
}
