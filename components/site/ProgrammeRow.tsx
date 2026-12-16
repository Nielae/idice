import { Arrow, Icon } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import type { Fact, Programme } from "@/content/programmes";
import { cx } from "@/lib/style";

/** One fund or programme, as a row or (in "cards") as a card with its icon. Without a page of its own it is not a link. */
export function ProgrammeRow({ p, card, quiet, facts = p.facts }: { p: Programme; card?: boolean; quiet?: boolean; facts?: Fact[] }) {
  const state = <span className="state"><span className={`status ${p.tone}`}>{p.status}</span></span>;
  const inside = (
    <>
      {card && state}
      <span className="name-cell"><span className="name">{card && <Icon name={p.icon} className="fund-ic" />}{p.name}<span className="vh">. </span><span className="sum">{p.sum}</span></span></span>
      <dl>{facts.map(([k, v, num]) => <div key={k}><dt>{k}</dt><dd className={num ? "num" : undefined}>{v}</dd></div>)}</dl>
      {!card && state}
      <span className="go" aria-hidden={!p.href || undefined}>{p.href && <Arrow />}</span>
    </>
  );
  return <li>{p.href ? <Link className={cx("fund", quiet && "is-quiet")} href={p.href}>{inside}</Link> : <div className="fund is-quiet">{inside}</div>}</li>;
}
export const ProgrammeList = ({ list, cards, gap }: { list: Programme[]; cards?: boolean; gap?: boolean }) => (
  <Reveal as="ul" className={cx("funds", cards && "funds-lead is-even")} style={gap ? { marginTop: 28 } : undefined}>{list.map((p) => <ProgrammeRow key={p.name} p={p} card={cards} />)}</Reveal>
);
