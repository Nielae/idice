"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** The bar at the bottom of a phone screen. It publishes its real height, so the page's spacing matches it at any text size. */
export function ApplyBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    document.body.classList.add("has-apply-bar");
    const ro = new ResizeObserver(() => { const h = ref.current?.getBoundingClientRect().height; if (h) root.style.setProperty("--apply-bar-h", `${Math.ceil(h)}px`); });
    ro.observe(ref.current!);
    return () => { ro.disconnect(); document.body.classList.remove("has-apply-bar"); root.style.removeProperty("--apply-bar-h"); };
  }, []);
  return <div ref={ref} className="apply-bar">{children}</div>;
}
