import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { GrowthChart } from "@/components/home/GrowthChart";
import { Closing } from "@/components/site/Closing";
import { Block } from "@/components/site/DetailPage";
import { Crumbs, Page, PageHead } from "@/components/site/Page";
import { ProgrammeRow } from "@/components/site/ProgrammeRow";
import { FounderRow, inState, Photo } from "@/components/stories/FounderCard";
import { ButtonLink, TextLink } from "@/components/ui/Link";
import { Facts } from "@/components/ui/Lists";
import { Reveal } from "@/components/ui/Reveal";
import { PROGRAMMES, type Fact, type Programme } from "@/content/programmes";
import { getDirectory, getFounders, type Founder } from "@/lib/content";
import { page } from "@/lib/routes";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = async () => (await getFounders()).founders.map(({ slug }) => ({ slug }));
const find = async (slug: string) => (await getFounders()).founders.find((f) => f.slug === slug);

/** The fund's terms as they read at the end of a story. */
const TERMS: Record<Founder["fundKey"], { p: Programme; facts?: Fact[] }> = {
  boi: { p: PROGRAMMES.boi, facts: [["Amount", "₦10M – ₦1B", true], ["Cost", "Max 10% a year", true]] },
  isdb: { p: PROGRAMMES.isdb, facts: [["Funds", "Equipment and assets", true], ["Cost", "Agreed markup, no interest", true]] },
  lab: { p: PROGRAMMES.foundersLab },
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find((await params).slug);
  return f ? { title: `${f.name}, ${f.business}`, description: `${f.line} ${f.name}, ${f.business}, used ${f.fundKey === "boi" ? "a " : ""}${f.amountLong} from the ${f.fund}.` } : {};
}

export default async function FounderStory({ params }: Props) {
  const [f, { founders, quarters, loanAt }, everyone] = await Promise.all([find((await params).slug), getFounders(), getDirectory()]);
  if (!f) notFound();
  const shapes = (["a", "b", "c"] as const)[[...`story-${f.slug}.html`].reduce((n, c) => n + c.charCodeAt(0), 0) % 3], others = everyone.filter((o) => o.slug && o.slug !== f.slug), { p, facts } = TERMS[f.fundKey];
  return (
    <Page>
      <div className="wrap">
        <Crumbs trail={[["Results", page("results")], ["Founder stories", page("stories")]]} here={f.business} />
        <div className="story-head">
          <PageHead title={f.name} lede={`Founder of ${f.business}, ${inState(f.state)}. ${f.line}`} />
          <figure className="portrait has-photo story-portrait seq-late"><Photo f={f} sizes="(max-width: 860px) 90vw, 400px" eager /><span className="tag">{f.sector}</span></figure>
        </div>
        <Facts className="story-facts" items={[{ k: "Funding", v: f.amount, note: f.kind, num: true }, { k: "Fund", v: f.fund }, { k: "Sector", v: f.sector }, { k: "State", v: f.state === "FCT" ? "FCT (Abuja)" : f.state }, { k: "Year", v: f.year, num: true }]} />
        <article className="story-body">
          {f.story.map((part, i) => (
            <Fragment key={part.title}>
              <section className="story-part"><h2 className="h3">{part.title}</h2>{part.text.map((t) => <p key={t}>{t}</p>)}</section>
              {i === 1 && <blockquote className="pull"><p>“{f.quote}”</p><footer>{f.name}, {f.business}</footer></blockquote>}
            </Fragment>
          ))}
        </article>
        <section className="block story-value">
          <h2 className="h2">The business since the funding</h2>
          <Reveal as="p" className="prose">Valued at <b>{f.value}</b> today. {f.backing}.</Reveal>
          <GrowthChart id={f.slug} growth={f.growth} quarters={quarters} loanAt={loanAt} support={f.fundKey === "isdb" ? "finance" : "loan"} />
        </section>
        <Block title={`The fund ${f.name.split(" ")[0]} used`}>
          <Reveal as="p" className="prose">The terms below are the fund’s terms today. Check whether it is open, and what it costs, before you apply.</Reveal>
          <ul className="funds" style={{ marginTop: 24 }}><ProgrammeRow p={p} facts={facts} /></ul>
        </Block>
        <Block last title="More founder stories">
          <ul className="funds founders" style={{ marginTop: 24 }}>{others.map((o) => <FounderRow key={o.slug} f={o} />)}</ul>
          <p className="funds-foot"><TextLink href={page("stories#founders")}>See all founders</TextLink></p>
        </Block>
      </div>
      <Closing shapes={shapes} title="Could this be your business next?" text="See what is open now and who each call is for. Applying is free.">
        <ButtonLink kind="main" href={page("opportunities")} arrow>See open calls</ButtonLink><ButtonLink kind="ghost" href={page("stories")}>All founder stories</ButtonLink>
      </Closing>
    </Page>
  );
}
