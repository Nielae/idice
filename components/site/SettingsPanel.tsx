"use client";
import { useEffect, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { changeSettings, resetSettings, useSettings, type Settings } from "@/lib/settings";
import { cx } from "@/lib/style";

type Option = { value: string; label: string; show?: ReactNode; className?: string };
const SUN = <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const MOON = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" fill="currentColor" /></svg>;
const HALF = <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor" /></svg>;

function Choice({ name, legend, options }: { name: keyof Settings; legend: string; options: Option[] }) {
  const value = useSettings()[name];
  return (
    <fieldset className="set-row"><legend>{legend}</legend>
      <span className="seg">
        {options.map((o) => (
          <label key={o.value} className={cx("seg-opt", o.className)}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => changeSettings({ [name]: o.value })} />
            <span data-tip={o.show ? o.label : undefined}>{o.show}{o.show || o.className?.startsWith("aa") ? <span className="vh">{o.label}</span> : o.label}</span>
          </label>
        ))}
      </span>
    </fieldset>
  );
}
function Dropdown({ name, label, options }: { name: keyof Settings; label: string; options: [string, string][] }) {
  return (
    <div className="set-row"><label htmlFor={`set-${name}`}>{label}</label>
      <span className="set-select">
        <select id={`set-${name}`} name={name} value={useSettings()[name]} onChange={(e) => changeSettings({ [name]: e.target.value })}>
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
      </span>
    </div>
  );
}

/** Fullscreen. Pages here change without a reload, so it simply stays on. F11 is the browser's own fullscreen: a page can see it but
 *  not end it, so the button names the key. Hidden where pages cannot go fullscreen (Safari on iPhone). */
const FULL = "(display-mode: fullscreen)";
const watchFull = (l: () => void) => {
  const m = window.matchMedia(FULL); document.addEventListener("fullscreenchange", l); m.addEventListener("change", l);
  return () => { document.removeEventListener("fullscreenchange", l); m.removeEventListener("change", l); };
};
function FullscreenButton() {
  const state = useSyncExternalStore(watchFull, () => !document.fullscreenEnabled ? "none" : document.fullscreenElement ? "on" : window.matchMedia(FULL).matches && !/Mac/.test(navigator.platform) ? "key" : "off", () => "none");
  if (state === "none") return null;
  return (
    <button className="set-link" type="button" disabled={state === "key"}
      onClick={() => (state === "on" ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>
      {state === "key" ? "Press F11 to exit fullscreen" : state === "on" ? "Exit fullscreen" : "Fullscreen"}
    </button>
  );
}

export function SettingsPanel({ panel, shown, open, close, from }: { panel: Ref<HTMLDivElement>; shown: boolean; open: boolean; close: (refocus?: boolean) => void; from: () => HTMLElement | null | undefined }) {
  useEffect(() => {
    if (!open) return;
    const el = document.getElementById("settings")!, g = from()?.getBoundingClientRect();
    if (g) el.style.transformOrigin = `${Math.round(g.left + g.width / 2 - el.getBoundingClientRect().left)}px -4px`;   // it grows out of the button
    el.querySelector<HTMLElement>("input:checked")?.focus({ preventScroll: true });
  }, [open, from]);
  return (
    <div ref={panel} className={cx("set-panel", open && "is-open")} id="settings" role="dialog" aria-label="Settings" hidden={!shown}
      onBlur={(e) => { const to = e.relatedTarget as Node | null; if (to && !e.currentTarget.contains(to) && to !== from()) close(); }}>
      <div className="set-top"><p className="set-title">Settings</p><p className="set-sub">Saved in this browser only.</p></div>
      <div className="set-group">
        <Choice name="theme" legend="Theme" options={[{ value: "light", label: "Light", show: SUN }, { value: "dark", label: "Dark", show: MOON }, { value: "device", label: "Match device", show: HALF }]} />
        <Choice name="text" legend="Text size" options={[{ value: "small", label: "Small", className: "aa aa-s" }, { value: "normal", label: "Normal", className: "aa" }, { value: "big", label: "BIG", className: "aa aa-l" }]} />
        <Dropdown name="contrast" label="Contrast" options={[["device", "Match device"], ["standard", "Standard"], ["more", "Higher"], ["bw", "Black and white"]]} />
        <Dropdown name="cvd" label="Colour vision" options={[["normal", "Standard"], ["protan", "Red-weak"], ["deutan", "Green-weak"], ["tritan", "Blue-weak"]]} />
      </div>
      <div className="set-group">
        <Choice name="motion" legend="Motion" options={[{ value: "normal", label: "Normal" }, { value: "reduce", label: "Reduced" }]} />
        <Choice name="font" legend="Headline font" options={[{ value: "normal", label: "Grotesk", className: "ff-grotesk" }, { value: "fraunces", label: "Fraunces", className: "ff-fraunces" }]} />
      </div>
      <div className="set-foot">
        <button className="set-link" type="button" onClick={resetSettings}>Reset all</button>
        <FullscreenButton />
        <button className="set-x" type="button" aria-label="Close settings" onClick={() => close(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      </div>
    </div>
  );
}
