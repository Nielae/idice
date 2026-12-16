"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { Icon, PausePlay } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import type { Founder } from "@/lib/content";
import { useCalm, useOnScreen, usePageHidden } from "@/lib/motion";
import { cx } from "@/lib/style";
import { GrowthChart } from "./GrowthChart";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const photo = (name: string, w: 480 | 960) => `/assets/portraits/${name}-${w}.webp`;

/** Founder stories. A new story every 8 seconds, timed by the ring on the photo: holding the carousel only pauses that ring, so it
 *  carries on from where it stopped. It holds under a mouse, for a keyboard user inside it, while off screen and in a hidden tab. On a
 *  phone, a tap on the controls or a swipe stops it for good. With reduced motion it starts paused; Play still works. */
export function FounderCarousel({ founders, quarters, loanAt, listed }: { founders: Founder[]; quarters: string[]; loanAt: number; listed: number }) {
  const count = founders.length + 1, calm = useCalm(), hidden = usePageHidden();
  const box = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), steps = useRef<HTMLDivElement>(null), touched = useRef(false), swipe = useRef<number | null>(null);
  const [at, setAt] = useState(0), [round, setRound] = useState(0);
  const [choice, setChoice] = useState<null | "play" | "pause">(null);   // what the visitor chose; until then the motion setting decides
  const [over, setOver] = useState(false), [focus, setFocus] = useState(false), [seen, setSeen] = useState(false);
  const stopped = choice ? choice === "pause" : calm, held = stopped || over || focus || !seen || hidden;
  useEffect(() => { if (calm) setChoice(null); }, [calm]);   // turning motion down always stops it
  useOnScreen(box, setSeen, 0.35);

  const go = useCallback((n: number) => { setAt(((n % count) + count) % count); setRound((r) => r + 1); }, [count]);   // a new round restarts the ring
  const steer = (n: number) => { if (touched.current) setChoice("pause"); go(n); };
  /* the controls sit at the right of the current story's category line */
  useLayout(() => {
    const place = () => {
      const s = stage.current, nav = steps.current, sec = s?.querySelector<HTMLElement>(".fs-slide.is-on .fs-sector");
      if (!s || !nav || !sec) return;
      box.current!.style.setProperty("--fs-nav-w", `${nav.offsetWidth}px`); s.style.setProperty("--fs-nav-y", `${sec.offsetTop + (sec.offsetHeight - nav.offsetHeight) / 2}px`);
    };
    place(); document.fonts?.ready.then(place);
    const ro = new ResizeObserver(place); ro.observe(stage.current!); return () => ro.disconnect();
  }, [at]);

  const ring = (n: number) => (
    <span className="fs-ring" aria-hidden="true"><svg viewBox="0 0 32 32"><circle className="fs-ring-track" cx="16" cy="16" r="12" />
      <circle key={n === at ? round : "off"} className="fs-ring-fill" cx="16" cy="16" r="12" pathLength={1} onAnimationEnd={() => { if (n === at && !stopped) go(at + 1); }} /></svg></span>
  );
  const slide = (n: number, label: string, picture: ReactNode, caption: [string, string], story: ReactNode, end = false) => (
    <article key={n} className={cx("fs-slide", end && "fs-end", n === at && "is-on")} id={`fs-${n}`} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${count}: ${label}`} aria-hidden={n !== at} inert={n !== at}>
      <figure className="fs-photo"><div className={cx("fs-frame", end && "fs-sheet")}>{picture}{ring(n)}</div><figcaption><b>{caption[0]}</b><span>{caption[1]}</span></figcaption></figure>
      <div className="fs-story">{story}</div>
    </article>
  );
  return (
    <Reveal box={box} className={cx("fs", held && "is-held", stopped && "is-stopped")} role="region" aria-roledescription="carousel" aria-label="Founder stories" data-ready="1"
      onPointerDown={(e: PointerEvent) => { touched.current = e.pointerType !== "mouse"; swipe.current = touched.current ? e.clientX : null; }}
      onPointerUp={(e: PointerEvent) => { const from = swipe.current; swipe.current = null; if (from !== null && Math.abs(e.clientX - from) > 48) steer(at + (e.clientX < from ? 1 : -1)); }}
      onPointerCancel={() => { swipe.current = null; }}
      onPointerEnter={(e: PointerEvent) => { if (e.pointerType === "mouse") setOver(true); }} onPointerLeave={() => setOver(false)}
      onFocus={(e: FocusEvent) => setFocus(e.target.matches(":focus-visible"))} onBlur={(e: FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
      <div ref={stage} className="fs-stage" aria-live={stopped ? "polite" : "off"}>
        <div ref={steps} className="fs-step">
          <button className="fs-arrow" type="button" data-fs="prev" aria-label="Previous story" aria-controls="fs-slides" onClick={() => steer(at - 1)}><Icon name="arrow-right" /></button>
          <span className="fs-dots" aria-hidden="true">{Array.from({ length: count }, (_, n) => <button key={n} type="button" tabIndex={-1} className={n === at ? "is-on" : undefined} onClick={() => steer(n)} />)}</span>
          <button className="fs-arrow" type="button" data-fs="next" aria-label="Next story" aria-controls="fs-slides" onClick={() => steer(at + 1)}><Icon name="arrow-right" /></button>
          <button className={cx("fs-arrow pp fs-toggle", stopped && "is-paused")} type="button" aria-label={stopped ? "Play the stories" : "Pause the stories"} onClick={() => { if (stopped) setRound((r) => r + 1); setChoice(stopped ? "play" : "pause"); }}><PausePlay /></button>
        </div>
        <div className="fs-slides" id="fs-slides">
          {founders.map((f, n) => slide(n, f.business,
            <img src={photo(f.photo, 960)} srcSet={`${photo(f.photo, 480)} 480w, ${photo(f.photo, 960)} 960w`} sizes="(max-width: 860px) calc(100vw - 80px), 400px" alt={`Portrait of ${f.name}`} width={720} height={900} loading="lazy" decoding="async" style={{ objectPosition: f.focus }} />,
            [f.name, `${f.business}, ${f.place}`],
            <>
              <p className="fs-sector">{f.sector}</p>
              <blockquote className="fs-quote">“{f.quote}”</blockquote>
              <GrowthChart id={`fs-${n}`} growth={f.growth} quarters={quarters} loanAt={loanAt} support={f.fund.startsWith("IsDB") ? "finance" : "loan"} />
              <div className="fs-fund"><p className="fs-amt num">{f.value}</p><p className="fs-unit">in valuation</p><p className="fs-desc">{f.backing}</p><p className="fs-meta">{f.fund} · {f.year}</p></div>
            </>))}
          {slide(count - 1, "All founder stories",
            <>{founders.map((f) => <img key={f.name} className="fs-tile" src={photo(f.photo, 480)} alt="" loading="lazy" decoding="async" width={480} height={600} style={{ objectPosition: f.focus }} />)}
              <span className="fs-tile fs-more" aria-hidden="true"><b>+{listed - founders.length}</b><span>more founders</span></span></>,
            ["Founder stories", "From our debt funds and Founders Lab"],
            <>
              <p className="fs-sector">All founders</p>
              <h3 className="fs-quote fs-end-line">Read more founder stories.</h3>
              <p className="fs-end-sub">Find founders like you by kind of business, fund or state. See what support they got, what they did with it, and what changed.</p>
              <ul className="fs-index">{founders.map((f, n) => <li key={f.name}><button type="button" onClick={() => { setChoice("pause"); go(n); }}><b>{f.name}</b><span>{f.business} · {f.sector}</span><Icon name="arrow-right" /><span className="vh">: back to this story</span></button></li>)}</ul>
            </>, true)}
        </div>
      </div>
    </Reveal>
  );
}
