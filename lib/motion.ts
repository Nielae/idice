"use client";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { useSettings } from "./settings";

const REDUCE = "(prefers-reduced-motion: reduce)";
/** For event handlers and drawing loops: is motion reduced right now, by the setting here or by the device? */
export const isCalm = () => document.documentElement.getAttribute("data-motion") === "reduce" || window.matchMedia(REDUCE).matches;
/** The same as a live value: the component redraws when it changes. */
export function useCalm() {
  const device = useSyncExternalStore((l) => { const m = window.matchMedia(REDUCE); m.addEventListener("change", l); return () => m.removeEventListener("change", l); }, () => window.matchMedia(REDUCE).matches, () => false);
  return useSettings().motion === "reduce" || device;
}
export const scrollTo = (el: Element | null, block: ScrollLogicalPosition = "start") => el?.scrollIntoView({ behavior: isCalm() ? "auto" : "smooth", block });

/** Calls back whenever the element comes into or leaves view. */
export function useOnScreen(ref: RefObject<Element | null>, fn: (seen: boolean) => void, threshold = 0) {
  const latest = useRef(fn);
  useEffect(() => { latest.current = fn; });
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver((es) => latest.current(es[es.length - 1].isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
}
export function usePageHidden() {
  return useSyncExternalStore((l) => { document.addEventListener("visibilitychange", l); return () => document.removeEventListener("visibilitychange", l); }, () => document.hidden, () => false);
}
