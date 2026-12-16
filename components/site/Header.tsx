"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { Link } from "@/components/ui/Link";
import { ThemeImage } from "@/components/ui/ThemeImage";
import { COMPLAINT, NAV, UTIL } from "@/content/site";
import { useDisclosure } from "@/lib/disclosure";
import { isCalm } from "@/lib/motion";
import { page, sectionOf } from "@/lib/routes";
import { cx } from "@/lib/style";
import { TopContact } from "./Menus";
import { SettingsPanel } from "./SettingsPanel";
import { starColours } from "./Stars";

const SLIDERS = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 22V11M18.5 7V2M12 22v-5M12 13V2M5.5 22V11M5.5 7V2M3.5 11h4M16.5 11h4M10 13h4" /></svg>;

const Logo = () => (
  <Link className="brand" href="/" aria-label="iDICE home">
    <ThemeImage dark="/assets/logo/logo-light.png" src="/assets/logo/logo-dark.png" width={200} height={52} alt="iDICE: Investment in Digital and Creative Enterprises Programme" />
  </Link>
);

export function Header() {
  const path = usePathname(), [stuck, setStuck] = useState(false), [menu, setMenu] = useState(false);
  const panel = useRef<HTMLDivElement>(null), gear = useRef<HTMLButtonElement>(null), burger = useRef<HTMLButtonElement>(null), burst = useRef<HTMLDivElement>(null);
  /* on phones the gear is hidden and the menu's Settings row opens the panel, so the menu button stands in for it */
  const opener = useCallback(() => (gear.current?.offsetParent ? gear.current : burger.current), []);
  const settings = useDisclosure(panel, opener);

  useEffect(() => { const on = () => setStuck(window.scrollY > 8); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menu); document.body.style.overflow = menu ? "hidden" : "";
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, [menu]);

  const section = sectionOf(path);
  const nav = path === "/" ? NAV : ([["Home", "/"], ...NAV] as const);
  return (
    <>
      <nav className="util" aria-label="For partners and help"><div className="wrap">{UTIL.slice(0, 2).map(([t, h]) => <Link key={t} href={h}>{t}</Link>)}<TopContact /></div></nav>
      <header className={cx("site-head", stuck && "stuck")}>
        <div className="wrap">
          <Logo />
          <nav className="nav" id="nav" aria-label="Main" onClick={(e) => { if ((e.target as Element).closest("a")) setMenu(false); }}>
            {nav.map(([t, h]) => <Link key={t} href={h} aria-current={t === section ? "page" : undefined}>{t}</Link>)}
            {[...UTIL, COMPLAINT].map(([t, h]) => <Link key={t} className="nav-util" href={h}>{t}</Link>)}
            <button className="nav-util nav-set" type="button" aria-controls="settings" onClick={() => { setMenu(false); settings.show(); }}>{SLIDERS}<span>Settings</span></button>
          </nav>
          <div className="head-end">
            <button ref={gear} className="set-btn" type="button" aria-label="Settings" aria-expanded={settings.open} aria-controls="settings" onClick={() => (settings.open ? settings.close() : settings.show())}>{SLIDERS}</button>
            <SettingsPanel panel={panel} from={opener} {...settings} />
            <ApplyButton layer={burst} />
            <button ref={burger} className="menu-btn" type="button" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}><span /></button>
          </div>
        </div>
      </header>
      <div ref={burst} className="ap-burst" aria-hidden="true" />
    </>
  );
}

/** Apply. With a mouse over it, a ring of small stars glides out from its edge, then a light trickle while the pointer stays. */
function ApplyButton({ layer }: { layer: RefObject<HTMLDivElement | null> }) {
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => { clearInterval(timer.current); timer.current = undefined; };
  useEffect(() => stop, []);
  const start = (e: PointerEvent<HTMLAnchorElement>) => {
    const box = layer.current!, btn = e.currentTarget;
    if (e.pointerType !== "mouse" || timer.current || isCalm() || document.documentElement.getAttribute("data-contrast") === "more") return;
    const colours = starColours(); let turn = 0;
    const star = (angle: number, delay: number) => {
      if (box.childElementCount > 48) return;
      const r = btn.getBoundingClientRect(), dx = Math.cos(angle), dy = Math.sin(angle);
      const k = Math.min(r.width / 2 / Math.max(Math.abs(dx), 0.001), r.height / 2 / Math.max(Math.abs(dy), 0.001)) - 3;   // where this line meets the edge
      const x = r.left + r.width / 2 + dx * k, y = r.top + r.height / 2 + dy * k, go = 22 + Math.random() * 38, glint = Math.random() < 0.35, size = glint ? 0.7 + Math.random() * 0.6 : 1;
      const el = document.createElement("i");
      if (glint) el.className = "is-glint"; else el.style.setProperty("--s", `${(2.5 + Math.random() * 2.5).toFixed(1)}px`);
      el.style.background = colours[Math.floor(Math.random() * colours.length)]; box.append(el);
      const at = (d: number, s: number, a: number) => `translate(${x + dx * d}px,${y + dy * d}px) rotate(${a}deg) scale(${s})`, duration = 1700 + Math.random() * 800;
      el.animate([{ opacity: 0, easing: "ease-in-out" }, { opacity: 0.9, offset: 0.28, easing: "ease-in-out" }, { opacity: 0.8, offset: 0.5, easing: "ease-in-out" }, { opacity: 0 }], { duration, delay, fill: "both" });
      el.animate([{ transform: at(0, size * 0.7, 0) }, { transform: at(go, size * 0.85, glint ? (Math.random() < 0.5 ? -45 : 45) : 0) }], { duration, delay, fill: "both", easing: "cubic-bezier(0.39, 0.575, 0.565, 1)" }).onfinish = () => el.remove();
    };
    const from = Math.random() * Math.PI * 2;
    for (let i = 0; i < 16; i++) star(from + ((i + (Math.random() - 0.5) * 0.6) / 16) * Math.PI * 2, Math.random() * 320);
    timer.current = setInterval(() => star((turn += 2.39996), 0), 190);   // steps round by the golden angle, so it covers every side
  };
  return <Link className="btn btn-ink btn-sm head-apply" href={page("opportunities")} onPointerEnter={start} onPointerLeave={stop} onClick={stop}>Apply</Link>;
}
