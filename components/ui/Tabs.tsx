"use client";
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { isCalm } from "@/lib/motion";
import { cx } from "@/lib/style";
import { Icon } from "./Icon";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
export type Tab = { key: string; label: string; icon?: string; show?: ReactNode; say?: string };
/** A row of tabs with a line that slides to the open one. When they do not fit, they become pills on one row that scrolls sideways,
 *  fading at whichever end has more. Arrow keys, Home and End move between them.
 *  panel: the one panel they all control; without it, each tab controls the panel whose id is its key. */
export function Tabs({ label, id, tabs, open, onOpen, panel }: { label: string; id: string; tabs: Tab[]; open: string; onOpen: (key: string) => void; panel?: string }) {
  const bar = useRef<HTMLDivElement>(null), kept = useRef("");
  useLayout(() => {
    const el = bar.current!;
    const ends = () => { el.classList.toggle("more-left", el.scrollLeft > 4); el.classList.toggle("more-right", el.scrollLeft < el.scrollWidth - el.clientWidth - 4); };
    const fit = () => {
      const was = el.classList.contains("is-pills"), from = el.scrollLeft, t = el.querySelector<HTMLElement>('[aria-selected="true"]')!;
      el.classList.remove("is-pills");
      const pills = el.scrollWidth > el.clientWidth + 1;
      el.classList.toggle("is-pills", pills);
      el.style.setProperty("--x", String(t.offsetLeft)); el.style.setProperty("--w", String(t.offsetWidth));
      if (pills) {
        el.scrollLeft = from;
        if (!was || kept.current !== open) el.scrollTo({ left: Math.max(0, t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2), behavior: was && !isCalm() ? "smooth" : "auto" });
        kept.current = open;
      }
      ends();
    };
    fit(); document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit); ro.observe(el); el.addEventListener("scroll", ends, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", ends); };
  }, [open, tabs]);
  const key = (e: KeyboardEvent) => {
    const now = tabs.findIndex((t) => t.key === open), n = tabs.length, to = { ArrowRight: (now + 1) % n, ArrowLeft: (now + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); onOpen(tabs[to].key); bar.current!.querySelectorAll<HTMLElement>(".tab")[to].focus();
  };
  return (
    <div ref={bar} className="tab-bar" role="tablist" aria-label={label} onKeyDown={key}>
      {tabs.map((t) => <button key={t.key} className={cx("tab", t.icon && "has-ic")} type="button" role="tab" id={`${id}-${t.key || "all"}`} aria-controls={panel ?? t.key} aria-selected={t.key === open} tabIndex={t.key === open ? 0 : -1} aria-label={t.say} onClick={() => onOpen(t.key)}>{t.icon && <Icon name={t.icon} />}{t.label}{t.show}</button>)}
    </div>
  );
}
