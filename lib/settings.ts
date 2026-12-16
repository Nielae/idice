"use client";
import { useSyncExternalStore } from "react";

/** Display settings: one small store, saved in this browser and shown as data- attributes on <html>, which the stylesheet reads.
 *  It uses the prototype's storage keys. FIRST_PAINT below applies the same rules before React loads, so nothing flashes. */
export type Settings = {
  theme: "light" | "dark" | "device"; text: "small" | "normal" | "big"; contrast: "device" | "standard" | "more" | "bw";
  cvd: "normal" | "protan" | "deutan" | "tritan"; motion: "normal" | "reduce"; font: "normal" | "fraunces";
};
export const DEFAULTS: Settings = { theme: "light", text: "normal", contrast: "device", cvd: "normal", motion: "normal", font: "normal" };
const THEME = "idice-theme", REST = "idice-test";

let now = DEFAULTS, loaded = false;
const listeners = new Set<() => void>();
const mq = (q: string) => window.matchMedia(q);

function read(): Settings {
  try {
    const t = localStorage.getItem(THEME), rest = JSON.parse(localStorage.getItem(REST) || "{}");
    return { ...DEFAULTS, ...rest, theme: t === "dark" || t === "device" ? t : "light" };
  } catch { return DEFAULTS; }
}
function write(s: Settings) {
  try {
    if (s.theme === "light") localStorage.removeItem(THEME); else localStorage.setItem(THEME, s.theme);
    const rest = Object.fromEntries(Object.entries(s).filter(([k, v]) => k !== "theme" && v !== DEFAULTS[k as keyof Settings]));
    if (Object.keys(rest).length) localStorage.setItem(REST, JSON.stringify(rest)); else localStorage.removeItem(REST);
  } catch { /* private browsing: the setting lasts for this visit */ }
}
let fading: ReturnType<typeof setTimeout>;
function apply(s: Settings, fade = false) {
  const root = document.documentElement, set = (k: string, v: string | null) => (v === null ? root.removeAttribute(k) : root.setAttribute(k, v));
  if (fade) { root.classList.add("theme-changing"); clearTimeout(fading); fading = setTimeout(() => root.classList.remove("theme-changing"), 320); }
  set("data-theme", s.theme === "dark" || (s.theme === "device" && mq("(prefers-color-scheme: dark)").matches) ? "dark" : "light");
  for (const k of ["text", "motion", "font", "cvd"] as const) set(`data-${k}`, s[k] === "normal" ? null : s[k]);
  const c = s.contrast === "device" ? (mq("(prefers-contrast: more)").matches ? "more" : "standard") : s.contrast;
  set("data-contrast", c === "standard" ? null : "more"); set("data-bw", c === "bw" ? "" : null);
}
function load() {
  if (loaded) return;
  loaded = true; now = read(); apply(now);
  const again = (fade: boolean) => () => { now = read(); apply(now, fade); listeners.forEach((l) => l()); };
  window.addEventListener("storage", (e) => { if (e.key === THEME || e.key === REST) again(true)(); });   // changed in another tab
  mq("(prefers-color-scheme: dark)").addEventListener("change", again(true));
  mq("(prefers-contrast: more)").addEventListener("change", again(false));
}
export function changeSettings(change: Partial<Settings>) {
  load(); now = { ...now, ...change }; write(now); apply(now, "theme" in change); listeners.forEach((l) => l());
}
export const resetSettings = () => changeSettings(DEFAULTS);
const subscribe = (l: () => void) => { load(); listeners.add(l); return () => { listeners.delete(l); }; };
export const useSettings = () => useSyncExternalStore(subscribe, () => (load(), now), () => DEFAULTS);

/** Runs in <head> before anything is drawn. "is-held" keeps the opening out of sight until the fonts are in. */
export const FIRST_PAINT = `(function(d){try{var t=localStorage.getItem('${THEME}');if(t==='device')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',t==='dark'?'dark':'light');}catch(e){d.setAttribute('data-theme','light');}try{var p=JSON.parse(localStorage.getItem('${REST}')||'{}');['text','motion','font','cvd'].forEach(function(k){if(p[k]&&p[k]!=='normal')d.setAttribute('data-'+k,p[k]);});var c=p.contrast;if(c!=='more'&&c!=='standard'&&c!=='bw')c=matchMedia('(prefers-contrast: more)').matches?'more':'standard';if(c!=='standard')d.setAttribute('data-contrast','more');if(c==='bw')d.setAttribute('data-bw','');}catch(e){}d.classList.add('js','io','is-held');setTimeout(function(){d.classList.remove('is-held');d.classList.add('settled');if(!window.__idiceUp)d.classList.remove('io');},4000);})(document.documentElement);`;
