"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Notice } from "@/components/ui/Notice";
import { isCalm } from "@/lib/motion";
import { cx } from "@/lib/style";

export type Answers = Record<string, string | undefined>;
/** "why" is the reason shown when the answer is no. "options" replaces Yes and No. "when" asks a question only after certain answers. */
export type Question = { key: string; ask: string; help?: string; why?: string; options?: [value: string, label: string][]; when?: (a: Answers) => boolean };
type Pass = { title: string; text: string; actions: ReactNode };
export type CheckProps = {
  title: string; note: string; questions: Question[];
  pass: (a: Answers) => Pass;
  fail: { title: string; text: string };
  /** the next step for each "no"; the first that applies, in this order, is offered */
  next: [key: string, actions: ReactNode][];
};
const YES_NO: [string, string][] = [["yes", "Yes"], ["no", "No"]];

/** "Check you qualify". Nothing is stored or sent. A link can answer a question (?need=boi), and ?check=yes or ?check=no shows each result. */
export function Check({ title, note, questions, pass, fail, next }: CheckProps) {
  const [answers, setAnswers] = useState<Answers>({}), verdict = useRef<HTMLDivElement>(null), mine = useRef(false);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search), all = p.get("check"), start: Answers = {};
    questions.forEach((q, i) => {
      const options = q.options ?? YES_NO, v = p.get(q.key) ?? (all === "yes" || all === "no" ? (q.options ? options[0][0] : all === "no" && i !== 1 ? "no" : "yes") : null);
      if (options.some(([o]) => o === v)) start[q.key] = v!;
    });
    setAnswers((a) => ({ ...start, ...a }));
  }, [questions]);

  const asked = questions.filter((q) => !q.when || q.when(answers)), done = asked.every((q) => answers[q.key]);
  const missed = done ? asked.filter((q) => answers[q.key] === "no") : [], good = done && !missed.length ? pass(answers) : null, shown = good?.title ?? (missed.length ? fail.title : "");
  useEffect(() => { if (shown && mine.current) verdict.current?.scrollIntoView({ block: "nearest", behavior: isCalm() ? "auto" : "smooth" }); }, [shown]);

  return (
    <div className="check">
      <h2 className="h2">{title}</h2>
      <p className="quiet" style={{ marginTop: 8 }}>{note}</p>
      <ol className="qs">
        {asked.map((q) => (
          <li key={q.key}>
            <div className="q-text"><p id={`q-${q.key}`}>{q.ask}</p>{q.help && <details className="q-help"><summary>See what counts</summary><p>{q.help}</p></details>}</div>
            <span className={cx("yn", q.options && "is-wide")} role="radiogroup" aria-labelledby={`q-${q.key}`}>
              {(q.options ?? YES_NO).map(([v, label]) => <label key={v}><input type="radio" name={q.key} value={v} checked={answers[q.key] === v} onChange={() => { mine.current = true; setAnswers({ ...answers, [q.key]: v }); }} /><span>{label}</span></label>)}
            </span>
          </li>
        ))}
      </ol>
      {/* the result appears below the questions; screen readers hear it once, here */}
      <p className="vh" role="status">{shown && `Result: ${shown}. ${good?.text ?? missed.map((q) => q.why).join(" ")} Your next steps are below.`}</p>
      {shown && (
        <div ref={verdict} key={shown} className="verdict">
          {good ? <Notice tone="good" title={good.title}><p>{good.text}</p></Notice>
            : <Notice title={fail.title}><ul className="reasons">{missed.map((q) => <li key={q.key}>{q.why}</li>)}</ul><p>{fail.text}</p></Notice>}
          <div className="hero-actions">{good ? good.actions : next.find(([k]) => missed.some((q) => q.key === k))?.[1]}</div>
        </div>
      )}
    </div>
  );
}
