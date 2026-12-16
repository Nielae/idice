"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Line } from "@/components/ui/Icon";
import { CONTACT } from "@/content/site";
import { useDisclosure } from "@/lib/disclosure";
import { scrollTo } from "@/lib/motion";
import { OUT } from "@/lib/routes";
import { cx, vars } from "@/lib/style";
import { ContactLink } from "./ContactWindow";

/** A button with a small panel of links. Used for Contact (top bar and floating button) and for "On this page". */
function Menu({ id, className, up, trigger, label, children, inert, buttonClass }: { id: string; className?: string; up?: boolean; trigger: ReactNode; label?: string; children: ReactNode; inert?: boolean; buttonClass?: string }) {
  const box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  const opener = useCallback(() => btn.current, []);
  const { shown, open, show, close } = useDisclosure(box, opener);
  const links = () => [...(box.current?.querySelectorAll<HTMLElement>(".contact-link") ?? [])];
  useEffect(() => { if (inert) close(); }, [inert, close]);
  const arrows = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const l = links(), i = l.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault(); l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus();
  };
  const fromButton = (e: KeyboardEvent) => {
    if (e.key !== (up ? "ArrowUp" : "ArrowDown")) return;
    e.preventDefault(); show(); requestAnimationFrame(() => links().at(up ? -1 : 0)?.focus());
  };
  return (
    <div className={cx("contact-menu", className)} inert={inert}>
      <button ref={btn} className={cx("contact-trigger", buttonClass)} type="button" aria-haspopup="true" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => (open ? close() : show())} onKeyDown={fromButton}>{trigger}</button>
      <div ref={box} className={cx("contact-panel", up && "contact-panel--up", id === "toc-panel" && "toc-panel", open && "is-open")} id={id} hidden={!shown} onKeyDown={arrows} onClick={(e) => { if ((e.target as Element).closest("a")) close(); }}>{children}</div>
    </div>
  );
}

const PHONE = "M21.97 18.33c0 .36-.08.73-.25 1.09-.17.36-.39.7-.68 1.02-.49.54-1.03.93-1.64 1.18-.6.25-1.25.38-1.95.38-1.02 0-2.11-.24-3.26-.73s-2.3-1.15-3.44-1.98a28.75 28.75 0 0 1-3.28-2.8 28.42 28.42 0 0 1-2.79-3.27c-.82-1.14-1.48-2.28-1.96-3.41C2.24 8.67 2 7.58 2 6.54c0-.68.12-1.33.36-1.93.24-.61.62-1.17 1.15-1.67C4.15 2.31 4.85 2 5.59 2c.28 0 .56.06.81.18.26.12.49.3.67.56l2.32 3.27c.18.25.31.48.4.7.09.21.14.42.14.61 0 .24-.07.48-.21.71-.13.23-.32.47-.56.71l-.76.79c-.11.11-.16.24-.16.4 0 .08.01.15.03.23.03.08.06.14.08.2.18.33.49.76.93 1.28.45.52.93 1.05 1.45 1.58.54.53 1.06 1.02 1.59 1.47.52.44.95.74 1.29.92.05.02.11.05.18.08.08.03.16.04.25.04.17 0 .3-.06.41-.17l.76-.75c.25-.25.49-.44.72-.56.23-.14.46-.21.71-.21.19 0 .39.04.61.13.22.09.45.22.7.39l3.31 2.35c.26.18.44.39.55.64.1.25.16.5.16.78Z";

function ContactList() {
  const item = (hue: number, d: string | string[], link: ReactNode, text: ReactNode) => (
    <li className="contact-item" style={vars({ "--item": `var(--mc-${hue})` })}><span className="contact-ico"><Line d={d} /></span><span className="contact-text">{link}<span>{text}</span></span></li>
  );
  return (
    <ul className="contact-list">
      {item(7, ["M17 20.5H7c-3 0-5-1.5-5-5v-7c0-3.5 2-5 5-5h10c3 0 5 1.5 5 5v7c0 3.5-2 5-5 5Z", "m17 9-3.13 2.5c-1.03.82-2.72.82-3.75 0L7 9"], <ContactLink className="contact-link"><strong>Speak with iDICE</strong></ContactLink>, "Questions, applications, partnerships or press. We reply within 2 working days.")}
      {item(1, PHONE, <a className="contact-link" href={CONTACT.tel}><strong>Call the Bank of Industry</strong></a>, <>For debt fund applications: <span className="num tel">{CONTACT.phone}</span></>)}
      {item(4, ["M5.15 2v20", "M5.15 4h11.2c2.7 0 3.3 1.5 1.4 3.4l-1.2 1.2c-.8.8-.8 2.1 0 2.8l1.2 1.2c1.9 1.9 1.2 3.4-1.4 3.4H5.15"], <a className="contact-link" href={OUT.complaints}><strong>Make a complaint</strong></a>, "On grm.idice.ng. You can stay anonymous and track it.")}
      {item(5, ["M12 4v16", "m18.07 14.07-6.07 6.07-6.07-6.07"], <a className="contact-link" href="#site-contact" onClick={(e) => { e.preventDefault(); const to = document.getElementById("site-contact"); scrollTo(to, "center"); to?.querySelector("h2")?.focus({ preventScroll: true }); }}><strong>All contact details</strong></a>, "Email, phone and complaints, in the footer.")}
    </ul>
  );
}
export const TopContact = () => <Menu id="contact-panel-top" trigger={<><span>Contact</span><Line d="m6 9 6 6 6-6" /></>}><ContactList /></Menu>;

/** The floating buttons: contact on every page, and a contents list on a page that passes one. They appear once most of a screen has
 *  scrolled away and leave while the footer is in view. */
export function FloatingButtons({ contents }: { contents?: [id: string, label: string][] }) {
  const [shown, setShown] = useState(false), [here, setHere] = useState("");
  useEffect(() => {
    let tick = 0;
    const measure = () => {
      tick = 0;
      const foot = document.querySelector(".site-foot")?.getBoundingClientRect();
      setShown(window.scrollY > window.innerHeight * 0.6 && !(foot && foot.top < window.innerHeight));
      setHere(contents?.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.35).at(-1)?.[0] ?? "");
    };
    const ask = () => { tick ||= requestAnimationFrame(measure); };
    ask(); window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(tick); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [contents]);
  return (
    <>
      <Menu id="contact-panel-fab" up inert={!shown} className={cx("contact-fab", shown && "is-shown")} buttonClass="fab-btn" label="Contact iDICE" trigger={<Line d={[PHONE, "M18.5 9c0-.6-.47-1.52-1.17-2.27-.64-.69-1.49-1.23-2.33-1.23M22 9c0-3.87-3.13-7-7-7"]} />}><ContactList /></Menu>
      {contents && (
        <Menu id="toc-panel" up inert={!shown} className={cx("contact-fab toc-fab", shown && "is-shown")} buttonClass="fab-btn toc-btn" label="On this page" trigger={<Line d={["M8 12.2h7M8 16.2h4.38", "M10 6h4c2 0 2-1 2-2 0-2-1-2-2-2h-4C9 2 8 2 8 4s1 2 2 2Z", "M16 4.02c3.33.18 5 1.41 5 5.98v6c0 4-1 6-6 6H9c-5 0-6-2-6-6v-6c0-4.56 1.67-5.8 5-5.98"]} />}>
          <p className="toc-title">On this page</p>
          <ul className="contact-list toc-list">
            {contents.map(([id, label]) => <li key={id} className="contact-item toc-item"><a className="contact-link" href={`#${id}`} aria-current={here === id ? "location" : undefined}><strong>{label}</strong></a></li>)}
          </ul>
        </Menu>
      )}
    </>
  );
}
