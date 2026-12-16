"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/style";
import { Tabs } from "./Tabs";

export type Panel = { id: string; label: string; icon?: string; plain?: boolean; content: ReactNode };
/** Sections shown one at a time under tabs. The address keeps the open one (/media#photos), so it can be linked to and survives a
 *  reload. "plain": the panel has nothing to tab to, so the panel itself takes the focus. */
export function TabPanels({ label, panels, className, panelClass }: { label: string; panels: Panel[]; className?: string; panelClass?: string }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(panels[0].id), [mine, setMine] = useState(false);
  useEffect(() => {
    const show = () => {
      const id = panels.find((p) => `#${p.id}` === window.location.hash)?.id;
      if (id) { setOpen(id); setMine(false); requestAnimationFrame(() => box.current?.scrollIntoView({ block: "start", behavior: "instant" })); }
    };
    show();   // a link can open a tab: /results#skills
    window.addEventListener("hashchange", show); return () => window.removeEventListener("hashchange", show);
  }, [panels]);
  return (
    <div ref={box} className={cx("tabs is-on", className)}>
      <Tabs label={label} id="tab" tabs={panels.map((p) => ({ key: p.id, label: p.label, icon: p.icon }))} open={open}
        onOpen={(id) => { setOpen(id); setMine(true); window.history.replaceState(null, "", `#${id}`); }} />
      {panels.map((p) => (
        <div key={p.id} className={cx(panelClass, "tab-panel", mine && p.id === open && "is-new")} id={p.id} role="tabpanel" aria-labelledby={`tab-${p.id}`} hidden={p.id !== open} tabIndex={p.plain ? 0 : undefined}>{p.content}</div>
      ))}
    </div>
  );
}
