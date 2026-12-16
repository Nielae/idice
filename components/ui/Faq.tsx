import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <Reveal className="faq">
      {items.map(({ q, a }) => <details key={q}><summary>{q}<span className="plus" aria-hidden="true" /></summary><div className="ans">{a}</div></details>)}
    </Reveal>
  );
}
