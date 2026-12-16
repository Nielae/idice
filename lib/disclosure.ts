"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { isCalm } from "./motion";

/** A small panel that opens from a button and is not a modal: the page stays usable. "shown" puts it on the page, "open" starts its
 *  entrance, so it can fade out before it is hidden. Escape closes it and hands focus back; so does a click anywhere else. */
export function useDisclosure(box: RefObject<HTMLElement | null>, opener: () => HTMLElement | null | undefined) {
  const [shown, setShown] = useState(false), [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), back = useRef(opener);
  useEffect(() => { back.current = opener; });
  const show = useCallback(() => { clearTimeout(timer.current); setShown(true); requestAnimationFrame(() => setOpen(true)); }, []);
  const close = useCallback((refocus = false) => {
    setOpen(false); clearTimeout(timer.current); timer.current = setTimeout(() => setShown(false), isCalm() ? 0 : 200);
    if (refocus) back.current()?.focus();
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      /* Escape with a dropdown's list open closes only that list; the next one closes the panel */
      let list = false; try { list = !!box.current?.querySelector("select:open"); } catch { /* older browsers */ }
      if (!list) close(true);
    };
    const down = (e: PointerEvent) => { const t = e.target as Element; if (!box.current?.contains(t) && !back.current()?.contains(t)) close(); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); };
  }, [open, box, close]);
  return { shown, open, show, close };
}
