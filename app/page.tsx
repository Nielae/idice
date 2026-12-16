import type { Metadata } from "next";
import { AreaCard } from "@/components/home/AreaCards";
import { Backers } from "@/components/home/Backers";
import { FounderCarousel } from "@/components/home/FounderCarousel";
import { OpenCalls, type Call } from "@/components/home/OpenCalls";
import { OpenLine, type OpenItem } from "@/components/home/OpenLine";
import { StoryCard, StoryRow } from "@/components/news/StoryCard";
import { Closing } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page } from "@/components/site/Page";
import { Stars } from "@/components/site/Stars";
import { Faq } from "@/components/ui/Faq";
import { Headline, wordCount } from "@/components/ui/Headline";
import { Ledger, type Measure } from "@/components/ui/Ledger";
import { ButtonLink, Link, TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { AREAS } from "@/content/programmes";
import { officialSites } from "@/content/site";
import { getFounders, getHomeNews, getStoryTypes } from "@/lib/content";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = {
  title: { absolute: "Backing Nigeria's tech and creative talent | iDICE" },
  description: "iDICE funds businesses, trains young people and builds innovation centres across Nigeria. See what is open and who it is for. Free to apply.",
};
const HEADLINE = "Backing Nigeria's Tech and Creative Talent";
const CONTENTS: [string, string][] = [["open-now", "Available opportunities"], ["areas", "Our programmes"], ["results-now", "Results and targets"], ["news", "Latest news"], ["founders", "Founders we have backed"], ["partners-press", "Partners and press"], ["faq", "Frequently asked questions"]];
const SKILLS = page("programme-skills-to-jobs"), BOI = page("fund-boi-debt"), ISDB = page("fund-isdb-debt");

const OPEN: OpenItem[] = [
  { href: SKILLS, name: "Skills to Jobs", terms: "Free training · ages 15 to 35" },
  { href: BOI, name: "BOI–iDICE Debt Fund", terms: "Loans of", money: "₦10M – ₦1B" },
  { href: ISDB, name: "IsDB–iDICE Debt Fund", terms: "No-interest equipment finance" },
];
const CALLS: Call[] = [
  { href: BOI, icon: "coins", name: "BOI–iDICE Debt Fund", sum: "Affordable loans for registered tech and creative businesses ready to grow.", get: <>Loans of <span className="nw money">₦10M – ₦1B</span></>, cost: "Up to 10% a year" },
  { href: ISDB, icon: "coins", name: "IsDB–iDICE Debt Fund", sum: "Non-interest finance for the equipment and other assets your business needs.", get: "Equipment and assets", cost: "A fixed markup, no interest" },
  { href: SKILLS, icon: "monitor", name: "Skills to Jobs", sum: "Free digital, creative and workplace training for ages 15 to 35, with help finding work.", get: "Training and job help", cost: "Free" },
];
const MEASURES: Measure[] = [
  { kind: "Result", figure: "185", what: "founders joined the first Founders Lab cohort, chosen from more than 7,000 applications. 38% are women.", source: "Source: idice.ng news, June 2026" },
  { kind: "Result", figure: "6 zones", what: "Skills to Jobs opened in every zone of the country on 29 September 2026.", source: "Source: Nairametrics, 29 September 2026" },
  { kind: "Target", figure: "300,000", what: "young people trained through Skills to Jobs, at least 4 in 10 of them women.", source: "Source: idice.ng, Skills to Jobs page, 2026" },
  { kind: "Target", figure: "66", what: "innovation centres in universities and polytechnics.", source: "Source: idice.ng questions page, 2026" },
  { kind: "Target", figure: "6.1 million", what: "jobs, counting those created directly and indirectly over the life of the programme.", source: "Source: African Development Bank appraisal report, 2021" },
];
const QUESTIONS = [
  { q: "What is iDICE?", a: <p>iDICE stands for Investment in Digital and Creative Enterprises. It is a Federal Government of Nigeria programme, worth about US$618 million, that funds and supports tech and creative businesses. The Bank of Industry runs it.</p> },
  { q: "Who can apply?", a: <><p>It depends on the fund or programme. Between them they cover startups, creative businesses, young people looking for skills and work, innovation hubs, universities and polytechnics.</p><p>The <Link href={page("programmes")}>Programmes page</Link> shows who each one is for.</p></> },
  { q: "Does it cost anything to apply?", a: <p>No. Applying is free. We will never ask you to pay a fee to apply or to speed up your application, and neither will anyone at the Bank of Industry.</p> },
  { q: "What is the difference between the two debt funds?", a: <><p>The BOI–iDICE Debt Fund is a conventional loan with interest of no more than 10% a year.</p><p>The IsDB–iDICE Debt Fund charges no interest. The fund buys the asset you need and sells it to you at an agreed price, which you pay in instalments. It is open to all eligible Nigerians, whatever their faith.</p></> },
  { q: "How are applications chosen, and how long does it take?", a: <p>Each fund and programme has its own criteria, set out on its page with the steps and how long each one takes. <Link href={page("how-to-apply")}>How to apply</Link> walks through it.</p> },
  { q: "How do I know this is the real iDICE?", a: <><p>The only official sites are {officialSites}, and applying is always free. Some application forms are on ActivityInfo or Google. Open those from a link on our sites, not from a message.</p><p>If anyone asks you to pay, or contacts you from another site, it is not us. Tell the <a href={OUT.complaints}>complaints desk</a>.</p></> },
];

export default async function Home() {
  const [{ top, rest }, types, founders] = await Promise.all([getHomeNews(), getStoryTypes(), getFounders()]);
  return (
    <Page contents={CONTENTS}>
      <section className="hero">
        <Stars look="hero" className="hero-stars" />
        <div className="wrap hero-grid">
          <div>
            <div className="seq" style={wordCount(HEADLINE)}>
              <Headline text={HEADLINE} light={2} accent={1} />
              <p className="lede">Finance for businesses, free training for young people, and innovation centres on campuses. Backed by the Federal Government. Free to apply.</p>
              <div className="hero-actions"><ButtonLink kind="main" href="#open-now" arrow>See what is open</ButtonLink><ButtonLink kind="ghost" href={page("programmes")}>The whole programme</ButtonLink></div>
              <OpenLine items={OPEN} />
            </div>
          </div>
          <div className="seq-late"><div className="hero-swirl" aria-hidden="true"><picture><source media="(max-width: 860px)" srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" /><img src="/assets/motif/swirl-tint.svg" alt="" width={626} height={280} decoding="async" /></picture></div></div>
        </div>
      </section>
      <Backers />

      <Section id="open-now">
        <Head chip="Available Opportunities" title="Open for applications now" lede="You can apply to these three today. What you get and what it costs are below, before you click anything." />
        <OpenCalls calls={CALLS} />
        <div className="funds-after">
          <p>Applying is free, and each page shows where to apply. The only official sites are {officialSites}.</p>
          <TextLink href={page("opportunities")}>Every opportunity, including what opens next</TextLink>
        </div>
      </Section>

      <Section id="areas">
        <Head chip="Our Programmes" title="Three areas of work" lede="Everything we do sits in one of these areas, and each holds the programmes you can apply to. If you need money for your business, start with Access to Finance." />
        <Reveal className="choices comps">{AREAS.map((a) => <AreaCard key={a.id} a={{ ...a, href: page(`programmes#${a.id}`), count: `${a.programmes.length} programmes` }} />)}</Reveal>
      </Section>

      <Section id="results-now" className="wash shapes shapes-c" inner="wrap split split-hold" before={<Stars look="gray" className="wash-stars" />}>
        <Head title="What we have done, and what we have promised" lede="What we have delivered so far, and how far we still have to go. Every figure links to its source.">
          <TextLink className="head-act" href={page("results#skills")}>All results and targets</TextLink>
        </Head>
        <Ledger rows={MEASURES} />
      </Section>

      <Section id="news">
        <Head title="Our latest news" />
        <Reveal className="news-home"><StoryCard s={top} types={types} variant="feature" /><ul className="news-rows">{rest.map((s) => <StoryRow key={s.id} s={s} types={types} />)}</ul></Reveal>
        <p className="list-after"><ButtonLink kind="ghost" href={page("news")} arrow>All news</ButtonLink></p>
      </Section>

      <Section id="founders">
        <Head title="Founders we have backed" lede="Different states, different sectors, the same starting point as you." />
        <FounderCarousel founders={founders.founders} quarters={founders.quarters} loanAt={founders.loanAt} listed={founders.listed} />
        <p className="list-after"><ButtonLink kind="ghost" href={page("stories")} arrow>See all founder stories</ButtonLink></p>
      </Section>

      <Section id="partners-press" inner="wrap split split-even">
        <Head size="h2" title="For partners, funders and the press" lede="Not applying for anything? Start here." />
        <Reveal className="quick">
          <TextLink icon="money" href={page("partners#invest")}>Fund managers and investors</TextLink>
          <TextLink icon="cap" href={page("partners#deliver")}>Universities, polytechnics and hubs</TextLink>
          <TextLink icon="document-text" href={page("partners#funders")}>Development partners: reports and procurement</TextLink>
          <TextLink icon="newspaper" href={page("news")}>Press: news and contacts</TextLink>
        </Reveal>
      </Section>

      <Section id="faq" inner="wrap two"><div><Head size="h2" title="Frequently asked questions" /><Faq items={QUESTIONS} /></div><ContactBox /></Section>

      <Closing title="Ready when you are." text="Two funds and one training programme are open now. Applying is free.">
        <ButtonLink kind="main" href={page("opportunities")} arrow>See every opportunity</ButtonLink><ButtonLink kind="ghost" href={page("programmes")}>The whole programme</ButtonLink>
      </Closing>
    </Page>
  );
}
