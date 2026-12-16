"use client";
import { createElement, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { whenOpen } from "@/components/site/Opening";
import { cx } from "@/lib/style";

/** A block whose parts ease in, one after another, the first time it comes into view. Without script it is simply there. */
export function Reveal({ as = "div", className, box, children, ...rest }: { as?: string; className?: string; box?: RefObject<HTMLElement | null>; children: ReactNode; [prop: string]: unknown }) {
  const own = useRef<HTMLElement>(null), ref = box ?? own;
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    [...el.children].forEach((c, i) => (c as HTMLElement).style.setProperty("--n", String(Math.min(i, 6))));
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    let wait: ReturnType<typeof setTimeout>;
    /* blocks already on the first screen follow the page's opening; the rest wait to be scrolled to */
    const off = whenOpen((first) => { if (first && el.getBoundingClientRect().top < window.innerHeight * 0.88) wait = setTimeout(() => io.observe(el), 650); else io.observe(el); });
    return () => { off(); clearTimeout(wait); io.disconnect(); };
  }, [ref]);
  return createElement(as, { ref, className: cx(className, as !== "section" && "reveal", seen && "in"), ...rest }, children);
}
