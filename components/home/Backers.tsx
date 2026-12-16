"use client";
import { useEffect, useRef, useState } from "react";
import { PausePlay } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { useCalm } from "@/lib/motion";
import { cx } from "@/lib/style";

const LOGOS = [
  { file: "fgn-arms", w: 62, h: 52, alt: "Coat of arms of the Federal Government of Nigeria", text: "Federal Government of Nigeria" },
  { file: "afdb", w: 86, h: 54, alt: "African Development Bank Group" }, { file: "afd", w: 96, h: 40, alt: "Agence Française de Développement" },
  { file: "isdb", w: 99, h: 52, alt: "Islamic Development Bank" }, { file: "boi-logo", w: 192, h: 38, alt: "Bank of Industry" },
];
function Logos({ copy }: { copy?: boolean }) {
  return (
    <ul className="logos" aria-hidden={copy || undefined}>
      {LOGOS.map((l) => <li key={l.file} className="logo-tile"><img src={`/assets/partners/${l.file}.png`} width={l.w} height={l.h} alt={copy ? "" : l.alt} draggable={false} />{l.text && <span>{l.text}</span>}</li>)}
    </ul>
  );
}
/** "Supported by": the row drifts on its own and can be dragged or flicked. It wraps by the width of one list, so no seam ever shows.
 *  With reduced motion it is a plain, still list. */
export function Backers() {
  const row = useRef<HTMLDivElement>(null), calm = useCalm();
  const [copies, setCopies] = useState(0), [paused, setPaused] = useState(false), stopped = useRef(false);
  const moving = copies > 0 && !calm;
  useEffect(() => { stopped.current = paused; }, [paused]);
  useEffect(() => {   // enough copies to fill two screens, so the loop never runs out
    const fill = () => { const w = row.current?.querySelector(".logos")?.getBoundingClientRect().width; if (w) setCopies((n) => Math.max(n, Math.ceil((window.innerWidth * 2) / Math.min(w, 1100)))); };
    fill(); window.addEventListener("resize", fill); return () => window.removeEventListener("resize", fill);
  }, []);
  useEffect(() => {
    const el = row.current!;
    if (!moving) { el.style.transform = ""; return; }
    let pos = 0, speed = 0, held = false, over = false, x = 0, moved = 0, last = 0, raf = 0;
    const down = (e: PointerEvent) => { if (e.button) return; held = true; speed = 0; x = e.clientX; moved = e.timeStamp; el.classList.add("dragging"); el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!held) return; const dx = e.clientX - x; pos += dx; speed = dx / Math.max(1, e.timeStamp - moved); x = e.clientX; moved = e.timeStamp; };
    const up = (e: PointerEvent) => { if (!held) return; held = false; el.classList.remove("dragging"); if (e.timeStamp - moved > 80) speed = 0; };
    const enter = () => { over = true; }, leave = () => { over = false; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("mouseenter", enter); el.addEventListener("mouseleave", leave);
    raf = requestAnimationFrame(function step(t) {
      const dt = Math.min(64, t - (last || t)), span = el.querySelector(".logos")!.getBoundingClientRect().width; last = t;
      if (!held) {
        if (Math.abs(speed) > 0.02) { pos += speed * dt; speed *= Math.pow(0.94, dt / 16); }
        else if (!over && !stopped.current) { speed = 0; pos -= (span / 32000) * dt; }
      }
      if (span > 0) pos = ((pos % span) - span) % span;
      el.style.transform = `translate3d(${pos.toFixed(2)}px, 0, 0)`; raf = requestAnimationFrame(step);
    });
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("mouseenter", enter); el.removeEventListener("mouseleave", leave); };
  }, [moving]);
  return (
    <section className="backers" aria-labelledby="backers-h">
      <Reveal className="wrap backers-head">
        <h2 id="backers-h">Supported by</h2>
        <button className={cx("pp pp-ring backers-toggle", paused && "is-paused")} type="button" aria-label={paused ? "Play the moving logos" : "Pause the moving logos"} hidden={!moving} onClick={() => setPaused(!paused)}><PausePlay /></button>
      </Reveal>
      <div ref={row} className={cx("marquee", moving && "is-driven")}><Logos />{moving && Array.from({ length: copies }, (_, i) => <Logos key={i} copy />)}</div>
    </section>
  );
}
