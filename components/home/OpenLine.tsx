"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import { isCalm, useCalm, useOnScreen, usePageHidden } from "@/lib/motion";
import { cx, vars } from "@/lib/style";

export type OpenItem = { href: string; name: string; terms: string; money?: string };

/** The hero's open line: every 5 seconds the name and terms roll, word by word, to the next open call, and the link goes with them.
 *  It holds under the pointer or keyboard focus, while off screen or in a hidden tab, and stays still with reduced motion. */
export function OpenLine({ items }: { items: OpenItem[] }) {
  const line = useRef<HTMLAnchorElement>(null);
  const [at, setAt] = useState(0), [held, setHeld] = useState(false), [seen, setSeen] = useState(true);
  const calm = useCalm(), hidden = usePageHidden();
  useOnScreen(line, setSeen);
  useEffect(() => {
    if (held || calm || hidden || !seen) return;
    const t = setInterval(() => setAt((n) => (n + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [held, calm, hidden, seen, items.length]);
  const it = items[at], words = pieces(it.name).length;
  return (
    <>
      <Link ref={line} className="open-line" href={it.href} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <span className="status open">Open now</span>
        <span className="cycle-text"><Roll as="b" className="roll" text={it.name} from={0} /> <Roll as="span" className="terms num roll" text={it.terms} money={it.money} from={words} /></span>
        <Arrow />
      </Link>
      <span className="cycle-dots" aria-hidden="true">{items.map((x, n) => <i key={x.name} className={n === at ? "is-on" : undefined} />)}</span>
    </>
  );
}

/** Words that roll on their own. A lone dot or dash travels with the word before it. */
const pieces = (t: string) => t.match(/\S+(?:\s+[–·](?=\s))?/g) ?? [];
function Words({ text, money, from }: { text: string; money?: string; from: number }) {
  const w = (t: string, n: number) => pieces(t).map((p, i) => <span key={i}><span className="roll-word" style={vars({ "--w": n + i })}>{p}</span>{" "}</span>);
  return <>{w(text, from)}{money && <span className="money">{w(money, from + pieces(text).length)}</span>}</>;
}
/** One slot. When its text changes the old words go up and out and the new ones come up from below, while the slot's width follows. */
function Roll({ as: Tag, className, text, money, from }: { as: "b" | "span"; className: string; text: string; money?: string; from: number }) {
  const slot = useRef<HTMLElement>(null), width = useRef(0);
  const [now, setNow] = useState({ text, money, id: 0 }), [old, setOld] = useState<{ text: string; money?: string; id: number } | null>(null), [moved, setMoved] = useState(true);
  if (text !== now.text) { setOld(now); setNow({ text, money, id: now.id + 1 }); setMoved(false); }   // the new words replace the old in the same paint
  useEffect(() => {
    if (moved) return;
    const el = slot.current!, w0 = width.current, w1 = el.querySelector<HTMLElement>(".roll-line:not(.is-leaving)")!.getBoundingClientRect().width;
    el.style.width = `${w0}px`; el.style.transitionDelay = `${w1 < w0 ? 400 : from * 45}ms`; void el.offsetWidth; el.style.width = `${w1}px`;
    const go = requestAnimationFrame(() => setMoved(true));
    return () => cancelAnimationFrame(go);
  }, [moved, from]);
  useEffect(() => {
    if (!moved) return;
    const t = setTimeout(() => { setOld(null); const el = slot.current; if (el) { el.style.width = ""; el.style.transitionDelay = ""; width.current = el.getBoundingClientRect().width; } }, isCalm() ? 0 : 1300);
    return () => clearTimeout(t);
  }, [moved, now.id]);
  return (
    <Tag ref={slot as never} className={className}>
      {old && <span key={old.id} className={cx("roll-line is-leaving", moved && "is-above")} aria-hidden="true"><Words text={old.text} money={old.money} from={from} /></span>}
      <span key={now.id} className={cx("roll-line", !moved && "is-below")}><Words text={now.text} money={now.money} from={from} /></span>
    </Tag>
  );
}
