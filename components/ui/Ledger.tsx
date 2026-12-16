"use client";
import { useRef, useState } from "react";
import { useOnScreen } from "@/lib/motion";
import { cx, vars } from "@/lib/style";
import { Reveal } from "./Reveal";

export type Measure = { kind: "Result" | "Target"; figure: string; what: string; source: string };
/** Results and targets, each with its source. still: no entrance (fund and programme pages). */
export function Ledger({ rows, still }: { rows: Measure[]; still?: boolean }) {
  const items = rows.map((r) => <li key={r.what}><span className={`kind ${r.kind.toLowerCase()}`}>{r.kind}</span><Figure text={r.figure} /><span className="what">{r.what}<small>{r.source}</small></span></li>);
  return still ? <ul className="ledger">{items}</ul> : <Reveal as="ul" className="ledger">{items}</Reveal>;
}
/** A figure whose digits roll into place once, like an odometer. It never counts: the number is the real one from the first frame, and
 *  screen readers get it plain. Dates stay still. Reduced motion (the stylesheet's job) shows it settled. */
function Figure({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null), [state, setState] = useState<"" | "is-rolled" | "is-rolled is-settled">("");
  useOnScreen(ref, (seen) => { if (seen && !state) { setState("is-rolled"); setTimeout(() => setState("is-rolled is-settled"), 1900); } }, 0.6);
  if (/[A-Z][a-z]{2,8} \d{4}/.test(text)) return <span className="fig num">{text}</span>;
  let n = 0;
  return (
    <span ref={ref} className={cx("fig num can-roll", state)}>
      <span className="vh">{text}</span>
      <span className="roll-line" aria-hidden="true">
        {[...text].map((ch, i) => /\d/.test(ch) ? <span key={i} className="roll" style={vars({ "--to": 10 + Number(ch), "--i": n++ })}><span className="roll-strip" /></span> : <span key={i} className="roll-still">{ch}</span>)}
      </span>
    </span>
  );
}
