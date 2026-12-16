import type { ReactNode } from "react";
import { cx } from "@/lib/style";
import { Icon } from "./Icon";
import { Link } from "./Link";
import { Reveal } from "./Reveal";

/** A short list with ticks. */
export const Checks = ({ items }: { items: ReactNode[] }) => (
  <Reveal as="ul" className="checks">{items.map((t, i) => <li key={i}><Icon name="tick-circle" size={24} /><span>{t}</span></li>)}</Reveal>
);
/** The row of key facts near the top of a fund, programme or founder page. */
export type KeyFact = { k: string; v: ReactNode; note?: string; num?: boolean };
export const Facts = ({ items, className }: { items: KeyFact[]; className?: string }) => (
  <Reveal as="dl" className={cx("facts", className)}>{items.map((f) => <div key={f.k}><dt>{f.k}</dt><dd className={f.num ? "num" : undefined}>{f.v}{f.note && <small>{f.note}</small>}</dd></div>)}</Reveal>
);
/** Rows with a label at the left and a link at the right: contacts, notices, press kit. */
export type KeyRow = { when: string; link: ReactNode; note?: string };
export function KeyRows({ rows, className, still }: { rows: KeyRow[]; className?: string; still?: boolean }) {
  const name = cx("ledger news", className), items = rows.map((r) => <li key={r.when}><span className="when">{r.when}</span><span className="what">{r.link}{r.note && <small>{r.note}</small>}</span></li>);
  return still ? <ul className={name}>{items}</ul> : <Reveal as="ul" className={name}>{items}</Reveal>;
}
/** Cards for documents ("doc") and guides ("guide"). */
export type Card = { href: string; icon: string; name: string; text: string; kind?: string };
export const LinkCards = ({ look, cards }: { look: "doc" | "guide"; cards: Card[] }) => (
  <Reveal as="ul" className={`choices ${look}-cards`} role="list">
    {cards.map((c) => (
      <li key={c.name} className="choice-cell"><Link className={`choice ${look}-card`} href={c.href}>
        <span className="choice-ic"><Icon name={c.icon} size={22} /></span><span className="choice-text"><b>{c.name}</b><span>{c.text}</span></span>
        {c.kind ? <span className="doc-foot"><span>{c.kind}</span><Icon name="export" size={20} /></span> : <Icon name="arrow-right" size={20} />}
      </Link></li>
    ))}
  </Reveal>
);
