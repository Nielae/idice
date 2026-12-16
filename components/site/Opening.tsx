"use client";
import { useEffect } from "react";

/** The page's opening: the <head> script holds everything out of sight, and this lets it go once the fonts are in (400 ms at most).
 *  Only the first page of a visit has an opening; moving between pages shows the next one straight away. */
let opened = false;
const waiting = new Set<(first: boolean) => void>();
export function whenOpen(fn: (first: boolean) => void) {
  if (opened) { fn(false); return () => {}; }
  waiting.add(fn);
  return () => { waiting.delete(fn); };
}
export function Opening() {
  useEffect(() => {
    (window as unknown as { __idiceUp: boolean }).__idiceUp = true;
    if (opened) return;
    const root = document.documentElement;
    let settle: ReturnType<typeof setTimeout>;
    Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 400))]).then(() => {
      if (opened) return;
      opened = true; root.classList.remove("is-held");
      waiting.forEach((fn) => fn(true)); waiting.clear();
      settle = setTimeout(() => root.classList.add("settled"), 3400);
    });
    return () => clearTimeout(settle);
  }, []);
  /* paper never scrolls: show everything and open every answer while printing */
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const before = () => {
      document.querySelectorAll(".reveal, .close").forEach((g) => g.classList.add("in")); document.documentElement.classList.add("settled");
      closed = [...document.querySelectorAll<HTMLDetailsElement>("details:not([open])")]; closed.forEach((d) => { d.open = true; });
    };
    const after = () => { closed.forEach((d) => { d.open = false; }); closed = []; };
    window.addEventListener("beforeprint", before); window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);
  return null;
}
