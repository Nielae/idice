import type { Story, StoryType } from "./content";
import { day } from "./dates";

/** News search. Every word typed must start a word somewhere in the story, so "ai" does not find "training"; a plural finds the
 *  singular and 50000 finds 50,000. Best match first: title, then category and figures, then summary, then the story itself. */
type Entry = { story: Story; title: string; sum: string; find: string; body: string[] };
const SMALL = new Set("a an and the of for to in on is are how what who when do does i with by".split(" "));

export function indexOf(stories: Story[], types: StoryType[]): Entry[] {
  return stories.map((s) => {
    const t = types.find((x) => x.key === s.type);
    return {
      story: s, title: s.title, sum: s.excerpt,
      find: [t?.tab, t?.label, day(s.date, true), s.source.label, ...s.figures.map((f) => `${f.value} ${f.label}`)].join(" | "),
      body: s.body.flatMap((b) => ("p" in b ? [b.p] : "h" in b ? [b.h] : "ul" in b ? b.ul : [`“${b.q}” ${b.by}`])),
    };
  });
}
export function terms(query: string): string[] {
  let words = query.toLowerCase().replace(/[‘’]/g, "'").split(/[^a-z0-9\u00c0-\u024f,.']+/).map((w) => w.replace(/^[,.']+|[,.']+$/g, "").replace(/'s$/, "")).filter(Boolean);
  for (const keep of [(w: string) => !SMALL.has(w), (w: string) => w.length > 1]) { const left = words.filter(keep); if (left.length) words = left; }
  return words.map((w) => {
    if (w.length < 3 && /^[a-z]+$/.test(w)) return `${w}(?![A-Za-z0-9])`;
    if (/^[\d,.]+$/.test(w)) return [...w.replace(/,/g, "")].map((d) => (d === "." ? "\\." : d)).join(",?");
    if (w.length > 3 && /[^s]s$/.test(w)) w = `${w.slice(0, -1)}s?`;
    return w.replace(/\./g, "\\.").replace(/e/g, "[eèé]");
  });
}
const rx = (t: string, flags = "i") => new RegExp(`(^|[^A-Za-z0-9\\u00c0-\\u024f])(${t})`, flags);

export function search(entries: Entry[], query: string) {
  const T = terms(query), phrase = query.toLowerCase();
  if (!T.length) return { hits: [] as Entry[], terms: T, closest: false };
  const scored = entries.map((e, order) => {
    let found = 0, points = e.title.toLowerCase().includes(phrase) ? 20 : 0;
    for (const t of T) {
      const r = rx(t), n = (r.test(e.title) ? 10 : 0) + (r.test(e.find) ? 5 : 0) + (r.test(e.sum) ? 4 : 0) + (e.body.some((p) => r.test(p)) ? 1 : 0);
      if (n) { found++; points += n; }
    }
    return { e, found, points, order };
  });
  let hits = scored.filter((x) => x.found === T.length);
  const closest = !hits.length && T.length > 1;   // nothing has every word: offer the nearest
  if (closest) hits = scored.filter((x) => x.found);
  hits.sort((a, b) => b.found - a.found || b.points - a.points || a.order - b.order);
  return { hits: hits.map((x) => x.e), terms: T, closest: closest && hits.length > 0 };
}
/** The text cut into pieces, the matching ones marked. */
export function marked(text: string, T: string[]) {
  const out: { text: string; hit: boolean }[] = [];
  let at = 0;
  for (const m of text.matchAll(rx(T.join("|"), "gi"))) {
    const from = m.index + m[1].length;
    if (from > at) out.push({ text: text.slice(at, from), hit: false });
    out.push({ text: m[2], hit: true }); at = from + m[2].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), hit: false });
  return out;
}
/** The summary if it has a match, otherwise the passage in the story that has most of them. */
export function passage(e: Entry, T: string[]) {
  const score = (p: string) => T.filter((t) => rx(t).test(p)).length;
  let best = e.sum, n = score(e.sum);
  for (const p of e.body) if (score(p) > n) { best = p; n = score(p); }
  if (best.length < 190) return best;
  const m = rx(T.join("|")).exec(best);
  let a = Math.max(0, (m ? m.index : 0) - 70), z = 0;
  if (a) a = best.indexOf(" ", a) + 1;
  z = Math.min(best.length, a + 180);
  if (z < best.length) z = best.lastIndexOf(" ", z);
  return `${a ? "… " : ""}${best.slice(a, z)}${z < best.length ? " …" : ""}`;
}
