"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { Tabs } from "@/components/ui/Tabs";
import type { Story, StoryType } from "@/lib/content";
import { indexOf, marked, passage, search } from "@/lib/news-search";
import { cx } from "@/lib/style";
import { StoryCard } from "./StoryCard";

const PAGE = 7, RESULTS = 10;   // the first page holds the large story and two rows of three; later pages hold two rows
const TOPICS = ["Skills to Jobs", "Debt fund", "Founders Lab", "Hubs"];   // offered when a search finds nothing
type View = { type: string; query: string; page: number };
const START: View = { type: "", query: "", page: 1 };
const results = (n: number) => (n === 1 ? "1 result" : `${n} results`), storyCount = (n: number) => (n === 1 ? "1 story" : `${n} stories`);
const address = (v: View) => { const p = new URLSearchParams(); if (v.type) p.set("t", v.type); if (v.query) p.set("q", v.query); if (v.page > 1) p.set("page", String(v.page)); return `/news${p.size ? `?${p}` : ""}`; };

/** The news page: categories, search and page numbers. The address keeps the choice (/news?t=launch&q=fund&page=2), so it can be
 *  shared, and Back and Forward step through it. The first stories are already in the page's HTML, so it reads without script too. */
export function Newsroom({ stories, types }: { stories: Story[]; types: StoryType[] }) {
  const [view, setView] = useState(START), [typed, setTyped] = useState(""), [fresh, setFresh] = useState(0);
  const input = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null), wait = useRef<ReturnType<typeof setTimeout>>(undefined), focusFirst = useRef(false);
  const index = useMemo(() => indexOf(stories, types), [stories, types]);
  const used = useMemo(() => types.filter((t) => stories.some((s) => s.type === t.key)), [stories, types]);

  const show = (change: Partial<View>, push = true) => {
    clearTimeout(wait.current);
    const next = { ...view, page: 1, ...change };
    setView(next); if (change.query !== undefined) setTyped(change.query); if (push) setFresh((n) => n + 1);
    window.history[push ? "pushState" : "replaceState"](null, "", address(next));
  };
  useEffect(() => {
    const read = () => {
      const p = new URLSearchParams(window.location.search), t = p.get("t") ?? "", query = (p.get("q") ?? "").trim();
      setView({ type: types.some((x) => x.key === t) ? t : "", query, page: Math.max(1, Number.parseInt(p.get("page") ?? "1", 10) || 1) }); setTyped(query);
    };
    read(); window.addEventListener("popstate", read);
    return () => { window.removeEventListener("popstate", read); clearTimeout(wait.current); };
  }, [types]);

  const { type, query } = view, found = useMemo(() => (query ? search(index, query) : null), [index, query]);
  const hits = found ? found.hits.filter((e) => !type || e.story.type === type) : [], all = type ? stories.filter((s) => s.type === type) : stories;
  const big = type ? 0 : 1, pages = Math.max(1, found ? Math.ceil(hits.length / RESULTS) : Math.ceil((all.length - big) / (PAGE - 1))), page = Math.min(view.page, pages);
  const listed = all.slice(page === 1 ? 0 : big + (page - 1) * (PAGE - 1), big + page * (PAGE - 1));
  const tabName = used.find((t) => t.key === type)?.tab, quoted = `“${query}”`, where = type ? ` in ${tabName}` : "";

  useEffect(() => { document.title = `${query ? `Search: ${query} | ` : tabName ? `${tabName} | ` : ""}News | iDICE`; }, [query, tabName]);
  useEffect(() => { if (focusFirst.current) { focusFirst.current = false; top.current?.querySelector<HTMLElement>("#news-panel .ncard-title a")?.focus({ preventScroll: true }); } });

  const tabs = useMemo(() => [{ key: "", label: "All" }, ...used.map((t) => ({ key: t.key, label: t.tab }))].map((t) => {
    if (!found) return t;
    const n = found.hits.filter((e) => !t.key || e.story.type === t.key).length;
    return { ...t, say: `${t.label}, ${results(n)}`, show: <span className="tab-n">{n}</span> };
  }), [used, found]);
  const say = !found ? storyCount(all.length) : !hits.length ? `No results for ${quoted}${where}`
    : found.closest ? `No story has every word in ${quoted}. ${hits.length === 1 ? "This one is close" : "These are the closest"}${where}.` : `${results(hits.length)} for ${quoted}${where}`;
  const clear = () => { show({ query: "" }); input.current?.focus(); };
  const turn = (n: number) => (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   // opening a page in a new tab still works
    e.preventDefault(); focusFirst.current = true; show({ page: n }); top.current?.scrollIntoView({ block: "start" });
  };
  const pageLink = (n: number) => ({ href: address({ ...view, page: n }), onClick: turn(n) });

  return (
    <div ref={top} className={cx("newsroom", query && "is-searching")}>
      <div className="news-tools">
        <Tabs label="Type of story" id="news-tab" tabs={tabs} open={type} onOpen={(key) => { if (key !== type || page !== 1) show({ type: key }); }} panel="news-panel" />
        <form className="news-find" role="search" action="/news" onSubmit={(e: FormEvent) => { e.preventDefault(); show({ query: typed.trim() }, false); }}>
          <label className="vh" htmlFor="news-q">Search the news</label><Icon name="search" size={20} />
          <input ref={input} type="search" id="news-q" name="q" placeholder="Search the news" autoComplete="off" value={typed}
            onChange={(e) => { const v = e.target.value; setTyped(v); clearTimeout(wait.current); wait.current = setTimeout(() => { const next = { ...view, query: v.trim(), page: 1 }; setView(next); window.history.replaceState(null, "", address(next)); }, 180); }}
            onKeyDown={(e) => { if (e.key === "Escape" && typed) { e.preventDefault(); clear(); } }} />
        </form>
      </div>
      <div id="news-panel" role="tabpanel" aria-labelledby={`news-tab-${type || "all"}`}>
        <div className="news-say">
          <p hidden={!!query} data-news-intro="">{used.find((t) => t.key === type)?.intro ?? "Read about new funds and training, the people taking part, and the partners we work with."}</p>
          <p role="status" data-news-count="">{say}</p>
          {query && <button className="news-clear" type="button" onClick={clear}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg><span>Clear search</span></button>}
        </div>
        {!found && <ul key={`list${fresh}`} className={cx("news-list", fresh > 0 && "is-new")}>{listed.map((s, i) => <StoryCard key={s.id} s={s} types={types} level={2} variant={i === 0 && page === 1 && !type ? "lead" : undefined} />)}</ul>}
        {found && hits.length > 0 && (
          <ul key={`results${fresh}`} className={cx("news-results", fresh > 0 && "is-new")}>
            {hits.slice((page - 1) * RESULTS, page * RESULTS).map((e) => <StoryCard key={e.story.id} s={e.story} types={types} level={2} variant="result" title={<Marked text={e.story.title} terms={found.terms} />} summary={<Marked text={passage(e, found.terms)} terms={found.terms} />} />)}
          </ul>
        )}
        {found && !hits.length && (
          <div className="news-none">
            <h2 className="h3">{found.hits.length ? "Nothing in this category" : "Nothing matches that search"}</h2>
            <p>{found.hits.length ? "Other news does match." : "Check the spelling, or search for a fund, a place or a partner."}</p>
            {found.hits.length > 0 ? <button className="btn btn-ghost" type="button" onClick={() => show({ type: "" })}>{found.hits.length === 1 ? "See the 1 result in all news" : `See all ${found.hits.length} results`}</button>
              : <div className="news-try"><span id="news-try-h">Try one of these</span><ul aria-labelledby="news-try-h">{TOPICS.map((t) => <li key={t}><a href={address({ ...START, query: t })} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show({ type: "", query: t }); input.current?.focus({ preventScroll: true }); }}>{t}</a></li>)}</ul></div>}
          </div>
        )}
        {pages > 1 && (
          <nav className="pager" aria-label="News pages">
            <a className="is-prev" hidden={page === 1} {...pageLink(page - 1)}><Icon name="arrow-right" size={20} /><span>Previous</span></a>
            <ul>{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <li key={n}><a {...pageLink(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>{n}</a></li>)}</ul>
            <a className="is-next" hidden={page === pages} {...pageLink(page + 1)}><span>Next</span><Icon name="arrow-right" size={20} /></a>
          </nav>
        )}
      </div>
    </div>
  );
}
const Marked = ({ text, terms }: { text: string; terms: string[] }) => <>{marked(text, terms).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))}</>;
