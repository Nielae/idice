"use client";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { Arrow, Icon } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { useCalm, useOnScreen, usePageHidden } from "@/lib/motion";
import { cx } from "@/lib/style";

export type Call = { href: string; icon: string; name: string; sum: string; get: ReactNode; cost: string };
/** The open calls. Every 8 seconds the charcoal highlight moves to the next card, so no fund looks like the main one. It holds while
 *  someone is on the cards; with reduced motion no card is highlighted at all. */
export function OpenCalls({ calls }: { calls: Call[] }) {
  const box = useRef<HTMLElement>(null), calm = useCalm(), hidden = usePageHidden();
  const [at, setAt] = useState(1), [over, setOver] = useState(false), [focus, setFocus] = useState(false), [seen, setSeen] = useState(false), [turning, setTurning] = useState(false);
  useOnScreen(box, setSeen, 0.25);
  useEffect(() => {
    if (calm || over || focus || !seen || hidden) return;
    let fade: ReturnType<typeof setTimeout>;
    const t = setInterval(() => { setTurning(true); setAt((n) => (n + 1) % calls.length); clearTimeout(fade); fade = setTimeout(() => setTurning(false), 540); }, 8000);
    return () => { clearInterval(t); clearTimeout(fade); setTurning(false); };
  }, [calm, over, focus, seen, hidden, calls.length]);
  return (
    <Reveal as="ul" box={box} className={cx("funds funds-lead", turning && "is-turning")}
      onPointerEnter={(e: PointerEvent) => { if (e.pointerType === "mouse") setOver(true); }} onPointerLeave={() => setOver(false)} onFocus={() => setFocus(true)}
      onBlur={(e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
        {calls.map((c, i) => (
          <li key={c.name}>
            <Link className={cx("fund", !calm && i === at && "is-lead")} href={c.href}>
              <span className="state"><span className="status open">Open</span></span>
              <span className="name-cell"><span className="name"><Icon name={c.icon} className="fund-ic" />{c.name}<span className="vh">. </span><span className="sum">{c.sum}</span></span></span>
              <dl><div><dt>You get</dt><dd>{c.get}</dd></div><div><dt>Cost</dt><dd className="num">{c.cost}</dd></div></dl>
              <span className="go"><Arrow /></span>
            </Link>
          </li>
        ))}
    </Reveal>
  );
}
