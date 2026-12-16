"use client";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { cx, vars } from "@/lib/style";

const naira = (m: number) => (m >= 1000 ? `₦${(m / 1000).toFixed(1).replace(/\.0$/, "")}B` : `₦${m}M`);
/** A founder's valuation by quarter. Point along the line with a mouse, or Tab to it and use the arrow keys: it is a slider to screen
 *  readers, so each step is read out. The hidden table lists every quarter as well. */
export function GrowthChart({ id, growth, quarters, loanAt, support }: { id: string; growth: number[]; quarters: string[]; loanAt: number; support: "loan" | "finance" }) {
  const top = Math.max(...growth), last = growth.length - 1;
  const pts = growth.map((v, i) => ({ q: quarters[i], v: naira(v), x: (i * 100) / last, y: 40 - (v / top) * 34 }));
  const [at, setAt] = useState(last), [shown, setShown] = useState(false);
  const p = pts[at], path = pts.map((d, i) => `${i ? "L" : "M"}${d.x.toFixed(2)},${d.y.toFixed(2)}`).join(" "), pct = (n: number) => `${n.toFixed(2)}%`;
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: last, PageUp: at + 4, PageDown: at - 4 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); setAt(Math.max(0, Math.min(last, to))); setShown(true);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last)))); setShown(true);
  };
  return (
    <figure className="fs-chart">
      <figcaption className="fs-chart-head">Valuation<span className="vh">, {quarters[0]} to {quarters[last]}. Valuation grew from {pts[0].v} in {quarters[0]} to {pts[last].v} in {quarters[last]}. The iDICE {support} came in {quarters[loanAt]}.</span></figcaption>
      <div className="fs-plot" tabIndex={0} role="slider" aria-label="Valuation by quarter. Use the arrow keys to read each quarter." aria-valuemin={1} aria-valuemax={pts.length} aria-valuenow={at + 1}
        aria-valuetext={`${p.q}: ${p.v}${at === loanAt ? `, the quarter of the iDICE ${support}` : ""}`} onKeyDown={key} onPointerMove={move}
        onPointerLeave={(e) => { if (document.activeElement !== e.currentTarget) setShown(false); }} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setShown(true); }} onBlur={() => setShown(false)}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1"><stop className="fs-fade-top" offset="0" /><stop className="fs-fade-end" offset="1" /></linearGradient></defs>
          <path className="fs-area" fill={`url(#${id}-fade)`} d={`${path} L100,40 L0,40 Z`} />
          <line className="fs-loan" x1={pts[loanAt].x.toFixed(2)} y1="0" x2={pts[loanAt].x.toFixed(2)} y2="40" />
          <path className="fs-line" d={path} />
        </svg>
        <span className="fs-loan-label" style={{ left: pct(pts[loanAt].x) }} aria-hidden="true">iDICE {support}</span>
        <span className="fs-start" style={{ top: pct(pts[0].y * 2.5) }} aria-hidden="true">{pts[0].v}</span>
        <span className="fs-dot" style={{ left: "100%", top: pct(pts[last].y * 2.5) }} aria-hidden="true" />
        <span className={cx("fs-hover", p.x < 12 && "at-start", p.x > 88 && "at-end")} style={vars({ "--x": pct(p.x), "--y": pct(p.y * 2.5) })} hidden={!shown} aria-hidden="true"><span className="fs-dot" /><span className="fs-tip">{p.q} · {p.v}</span></span>
      </div>
      <div className="fs-axis" aria-hidden="true"><span>{quarters[0]}</span><span>{quarters[last]}</span></div>
      <div className="vh"><table><caption>Valuation by quarter</caption><tbody>{pts.map((d) => <tr key={d.q}><th scope="row">{d.q}</th><td>{d.v}</td></tr>)}</tbody></table></div>
    </figure>
  );
}
