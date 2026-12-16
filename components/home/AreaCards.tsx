"use client";
import { useEffect, useRef, useState } from "react";
import { drawStar, starColours } from "@/components/site/Stars";
import { Icon } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import { isCalm } from "@/lib/motion";
import { cx, vars } from "@/lib/style";

export type Area = { href: string; icon: string; hue: number; name: string; text: string; count: string; budget: string };
/** One area of work. While the card is hovered or has keyboard focus, a few small stars drift up behind its icon. */
export function AreaCard({ a }: { a: Area }) {
  const [on, setOn] = useState(false);
  return (
    <div className="choice-cell">
      <Link className="choice comp-card" href={a.href} style={vars({ "--step": `var(--mc-${a.hue})` })}
        onPointerEnter={(e) => { if (e.pointerType !== "touch") setOn(true); }} onPointerLeave={() => setOn(false)} onFocus={(e) => setOn(e.currentTarget.matches(":focus-visible"))} onBlur={() => setOn(false)}>
        <span className="choice-ic"><IconStars on={on} /><Icon name={a.icon} size={22} /></span>
        <span className="choice-text"><b>{a.name}</b><span>{a.text}</span></span>
        <span className="comp-meta"><span>{a.count}</span><span><span className="num money">{a.budget}</span> budget <Icon name="arrow-right" size={20} /></span></span>
      </Link>
    </div>
  );
}
function IconStars({ on }: { on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), [live, setLive] = useState(false);
  useEffect(() => { if (on) { setLive(true); return; } const t = setTimeout(() => setLive(false), 600); return () => clearTimeout(t); }, [on]);   // keep drifting while they fade
  useEffect(() => {
    if (!live) return;
    const cv = ref.current!, w = cv.parentElement!.clientWidth, h = cv.parentElement!.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), ctx = cv.getContext("2d")!, colours = starColours([1, 2, 4, 6, 7, 1]);
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* spread over a loose grid, so no corner is empty */
    const stars = Array.from({ length: 16 }, (_, i) => { const glint = i % 3 === 0; return { x: ((i % 4) + Math.random()) * w / 4, y: (Math.floor(i / 4) + Math.random()) * h / 4, r: glint ? 2.4 + Math.random() * 1.4 : 0.55 + Math.random() * 0.5, glint, c: Math.floor(Math.random() * 6), base: 0.6 + Math.random() * 0.4, tw: 1400 + Math.random() * 1800, ph: Math.random() * 6.28, vy: 4 + Math.random() * 6 }; });
    let raf = 0, last = 0;
    const frame = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16, calm = isCalm(); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!calm) { s.y -= (s.vy * dt) / 1000; if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; } }
        ctx.globalAlpha = calm ? s.base : s.base * (0.55 + 0.45 * Math.sin((t / s.tw) * 6.28 + s.ph)); ctx.fillStyle = s.glint ? colours[s.c] : "#fff"; drawStar(ctx, s.x, s.y, s.r, s.glint);
      }
      if (!calm) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [live]);
  return live ? <canvas ref={ref} className={cx("ic-stars", on && "is-on")} aria-hidden="true" /> : null;
}
