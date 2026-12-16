import type { CSSProperties } from "react";
import { Arrow } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import type { DirectoryFounder, Founder } from "@/lib/content";
import { founder as href } from "@/lib/routes";
import { vars } from "@/lib/style";

export const inState = (state: string) => (state === "FCT" ? "the FCT" : state);
/** A founder's photo, cropped for a portrait frame. */
export function Photo({ f, sizes, eager }: { f: Pick<Founder, "photo" | "focus" | "name">; sizes: string; eager?: boolean }) {
  const at = (w: number) => `/assets/portraits/${f.photo}-${w}.webp`;
  return <img src={at(960)} srcSet={`${at(480)} 480w, ${at(960)} 960w`} sizes={sizes} alt={`Portrait of ${f.name}`} width={720} height={900} loading={eager ? undefined : "lazy"} decoding="async" style={{ objectPosition: f.focus }} />;
}
/** One founder. Without a photograph yet, a soft tint with the business's first letter. Founders with a story are links.
 *  show: what the line under the card says. */
export function FounderCard({ f, show, sizes = "(max-width: 640px) 70vw, (max-width: 1100px) 30vw, 230px", className, style }: { f: DirectoryFounder; show: "fund" | "amount" | "full"; sizes?: string; className?: string; style?: CSSProperties }) {
  const inside = (
    <>
      <figure className={`portrait ${f.photo ? "has-photo" : "no-photo"}`} style={f.photo ? undefined : vars({ "--pf": `var(--mc-${f.hue})` })}>
        {f.photo ? <Photo f={{ photo: f.photo, focus: f.focus!, name: f.name }} sizes={sizes} /> : <span className="pf-mono" aria-hidden="true">{f.business[0]}</span>}
        <span className="tag">{f.sector}</span>
        <figcaption><span className="who">{f.name}</span><span className="what">{f.business}, {inState(f.state)}</span></figcaption>
      </figure>
      <span className="story-card-terms">{show !== "fund" && <><b className="num">{f.amount}</b> </>}{f.fund}{show === "full" && ` · ${f.year}`}</span>
    </>
  );
  return <li className={className} style={style}>{f.slug ? <Link className="story-card" href={href(f.slug)}>{inside}</Link> : <div className="story-card">{inside}</div>}</li>;
}
/** One founder as a row, at the end of a story. */
export const FounderRow = ({ f }: { f: DirectoryFounder }) => (
  <li><Link className="fund founder" href={href(f.slug!)}>
    <span className="name-cell"><span className="name">{f.business}<span className="sum">{f.name} · {f.sector}</span></span></span>
    <dl><div><dt>State</dt><dd>{f.state}</dd></div><div><dt>Funding</dt><dd className="num">{f.amount}<small>{f.fund}</small></dd></div><div><dt>Year</dt><dd className="num">{f.year}</dd></div></dl>
    <span className="go"><span className="go-text">Story</span><Arrow /><span className="vh">: read the story</span></span>
  </Link></li>
);
