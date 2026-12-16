import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import type { Story, StoryType } from "@/lib/content";
import { day } from "@/lib/dates";
import { story as href } from "@/lib/routes";
import { cx, vars } from "@/lib/style";

type Types = StoryType[];
const typeOf = (s: Story, types: Types) => types.find((t) => t.key === s.type)!;
export const StoryDate = ({ s, long }: { s: Story; long?: boolean }) => <time dateTime={s.date}>{day(s.date, long)}</time>;

/** The story's photo, or the logo's swirl on its category's colour when there is no photo. */
export function StoryPicture({ s, types, sizes, className, eager, alt }: { s: Story; types: Types; sizes: string; className?: string; eager?: boolean; alt?: boolean }) {
  const tint = vars({ "--thumb": `var(${typeOf(s, types).hue})` }), loading = eager ? undefined : ("lazy" as const);
  if (s.img) return <div className={cx("news-thumb is-photo", className)} style={tint}><img className="news-photo" src={`/assets/news/${s.img}-960.webp`} srcSet={`/assets/news/${s.img}-480.webp 480w, /assets/news/${s.img}-960.webp 960w`} sizes={sizes} width={960} height={640} alt={alt ? s.alt ?? "" : ""} style={{ objectPosition: s.focus ?? "50% 50%" }} loading={loading} /></div>;
  const n = [...s.id].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return <div className={cx("news-thumb is-art", className)} style={tint} aria-hidden="true"><img className="news-swirl" src="/assets/motif/swirl-spectrum.svg" alt="" width={626} height={280} style={vars({ "--pos": `${n % 100}% ${((n * 7) % 60) - 30}%` })} loading={loading} /></div>;
}
export const StoryMeta = ({ s, types }: { s: Story; types: Types }) => <p className="ncard-meta"><span>{typeOf(s, types).label}</span><StoryDate s={s} /></p>;

const CARD = "(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 600px";
/** One card for the news page, "More stories", search results (variant "result") and Home's large story ("feature"). */
export function StoryCard({ s, types, variant, title, summary, level = 3 }: { s: Story; types: Types; variant?: "lead" | "result" | "feature"; title?: ReactNode; summary?: ReactNode; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3", Tag = variant === "feature" ? "article" : "li";
  return (
    <Tag className={cx("ncard", variant && `is-${variant}`)}>
      <StoryPicture s={s} types={types} sizes={variant === "result" ? "200px" : variant === "feature" ? "(max-width: 860px) 92vw, 660px" : CARD} eager={variant === "lead"} />
      <div className="ncard-text">
        <H className="ncard-title"><Link href={href(s.id)}>{title ?? s.title}</Link></H>
        <StoryMeta s={s} types={types} />
        <p className="ncard-sum">{summary ?? s.excerpt}</p>
        {variant === "lead" && <span className="ncard-go" aria-hidden="true">Read the story <Icon name="arrow-right" size={20} /></span>}
      </div>
    </Tag>
  );
}
/** Home: a story by title only, as a row. */
export const StoryRow = ({ s, types }: { s: Story; types: Types }) => (
  <li className="ncard"><div><h3 className="ncard-title"><Link href={href(s.id)}>{s.title}</Link></h3><StoryMeta s={s} types={types} /></div><Icon name="arrow-right" size={20} /></li>
);
