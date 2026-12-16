"use client";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Link";
import type { DirectoryFounder } from "@/lib/content";
import { FounderCard } from "./FounderCard";

const FIRST = 10;   // two rows of five, then "Show more"
const GROUPS: [string, string][] = [["all", "All"], ["tech", "Tech"], ["creative", "Creative"]];
const FUNDS: [string, string][] = [["all", "All"], ["boi", "BOI–iDICE Debt Fund"], ["isdb", "IsDB–iDICE Debt Fund"], ["lab", "Founders Lab"]];
type Pick = { group: string; fund: string; state: string };
const ALL: Pick = { group: "all", fund: "all", state: "all" }, KEYS = ["group", "fund", "state"] as const;

/** Find founders by kind of business, fund and state. The address keeps the choice, so a filtered list can be shared. */
export function Directory({ founders }: { founders: DirectoryFounder[] }) {
  const [pick, setPick] = useState(ALL), [limit, setLimit] = useState(FIRST), [round, setRound] = useState(0);
  const form = useRef<HTMLFormElement>(null), list = useRef<HTMLUListElement>(null), focusAt = useRef<number | null>(null);
  const counts = new Map<string, number>();
  for (const f of founders) counts.set(f.state, (counts.get(f.state) ?? 0) + 1);
  const states = [...counts].sort(([a], [b]) => Number(a === "FCT") - Number(b === "FCT") || a.localeCompare(b, "en"));

  useEffect(() => {
    const p = new URLSearchParams(window.location.search), ok = { group: GROUPS.map(([v]) => v), fund: FUNDS.map(([v]) => v), state: founders.map((f) => f.state) };
    setPick(Object.fromEntries(KEYS.map((k) => [k, ok[k].includes(p.get(k) ?? "") ? p.get(k) : "all"])) as Pick);
  }, [founders]);
  const choose = (change: Partial<Pick>) => {
    const next = { ...pick, ...change }, q = new URLSearchParams(KEYS.filter((k) => next[k] !== "all").map((k) => [k, next[k]]));
    setPick(next); setLimit(FIRST); setRound(round + 1);
    window.history.replaceState(null, "", `${window.location.pathname}${q.size ? `?${q}` : ""}${window.location.hash}`);
  };
  const clear = () => { choose(ALL); form.current?.querySelector<HTMLElement>("input")?.focus(); };
  const more = () => { focusAt.current = limit; setLimit(limit + FIRST); };
  useEffect(() => {   // "Show more" moves the focus to the first founder it adds
    const li = focusAt.current === null ? null : (list.current?.children[focusAt.current] as HTMLElement | undefined);
    focusAt.current = null;
    if (!li) return;
    const to = li.querySelector("a") ?? li; if (to === li) li.tabIndex = -1; to.focus();
  }, [limit]);

  const matches = founders.filter((f) => (pick.group === "all" || f.group === pick.group) && (pick.fund === "all" || f.fundKey === pick.fund) && (pick.state === "all" || f.state === pick.state));
  const active = KEYS.some((k) => pick[k] !== "all"), shown = Math.min(limit, matches.length), left = matches.length - shown;
  const chips = (name: "group" | "fund", legend: string, options: [string, string][]) => (
    <fieldset className="sf-group"><legend>{legend}</legend><div className="chips">{options.map(([v, t]) => <label key={v} className="chip"><input type="radio" name={name} value={v} checked={pick[name] === v} onChange={() => choose({ [name]: v })} /><span>{t}</span></label>)}</div></fieldset>
  );
  return (
    <>
      <form ref={form} className="sfilter" aria-label="Filter the founders" onSubmit={(e) => e.preventDefault()}>
        {chips("group", "Kind of business", GROUPS)}{chips("fund", "Fund they used", FUNDS)}
        <div className="sf-group sf-state"><label htmlFor="sf-state">State</label>
          <span className="select"><select id="sf-state" name="state" value={pick.state} onChange={(e) => choose({ state: e.target.value })}><option value="all">All states</option>{states.map(([s, n]) => <option key={s} value={s}>{s === "FCT" ? "FCT (Abuja)" : s} ({n})</option>)}</select></span>
        </div>
      </form>
      <div className="count"><strong role="status">{!active ? `All ${founders.length} founders` : !matches.length ? "No founders match" : matches.length === 1 ? "1 founder matches" : `${matches.length} founders match`}</strong>{active && <button className="reset" type="button" onClick={clear}>Clear filters</button>}</div>
      {matches.length > 0 && (
        <ul ref={list} key={round} className="founder-grid founders" id="founders-list">
          {matches.slice(0, limit).map((f, i) => <FounderCard key={f.business} f={f} show="full" sizes="(max-width: 560px) 45vw, (max-width: 860px) 30vw, (max-width: 1100px) 22vw, 230px" className={round || i >= FIRST ? "swap" : undefined} style={round || i >= FIRST ? { animationDelay: `${Math.min(i % FIRST, 5) * 30}ms` } : undefined} />)}
        </ul>
      )}
      {left > 0 && <div className="more-row"><button className="btn btn-ghost" type="button" aria-controls="founders-list" onClick={more}>{left > FIRST ? `Show ${FIRST} more founders` : `Show the last ${left === 1 ? "founder" : `${left} founders`}`}</button><span className="small quiet">Showing {shown} of {matches.length}</span></div>}
      {!matches.length && (
        <div className="empty">
          <h2 className="h2">No founders match yet</h2>
          <p>We have not published a story for that mix yet. Try a different state or fund, or clear the filters to see everyone.</p>
          <div className="hero-actions"><button className="btn btn-ink" type="button" onClick={clear}>Clear filters</button><ButtonLink kind="ghost" href="/opportunities">See open calls</ButtonLink></div>
        </div>
      )}
    </>
  );
}
