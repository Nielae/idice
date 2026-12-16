import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SeeOpenNow } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { FounderCard } from "@/components/stories/FounderCard";
import { Ledger, type Measure } from "@/components/ui/Ledger";
import { ButtonLink, TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { TabPanels } from "@/components/ui/TabPanels";
import { getDirectory } from "@/lib/content";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Results", description: "What iDICE has done so far and what it has promised, with the source and date of every figure." };
const LAUNCH = "Source: Nairametrics, 29 September 2026", QA = "Source: idice.ng questions page, 2026", APPRAISAL = "Source: African Development Bank appraisal report, 2021";
const SKILLS: Measure[] = [
  { kind: "Result", figure: "185", what: "founders joined the first Founders Lab cohort, chosen from more than 7,000 applications. 38% are women, against a target of 30%.", source: "Source: idice.ng news, June 2026" },
  { kind: "Result", figure: "6 zones", what: "Skills to Jobs opened in every zone of the country on 29 September 2026.", source: LAUNCH },
  { kind: "Result", figure: "50,000", what: "young people mobilised for Skills to Jobs in the North-Central zone.", source: "Source: Nairametrics, 4 December 2026" },
  { kind: "Target", figure: "300,000", what: "young people trained through Skills to Jobs, at least 4 in 10 of them women.", source: "Source: idice.ng, Skills to Jobs page, 2026" },
  { kind: "Target", figure: "66", what: "innovation centres in universities and polytechnics.", source: QA },
  { kind: "Target", figure: "75", what: "hubs, accelerators and incubators strengthened.", source: QA },
];
const FINANCE: Measure[] = [
  { kind: "Result", figure: "2 funds", what: "are open to businesses: the BOI–iDICE and IsDB–iDICE debt funds, worth US$110 million together.", source: "Source: idice.ng opportunities page, December 2026" },
  { kind: "Result", figure: "1 July 2026", what: "Kuramo Capital was appointed to manage the Fund of Funds.", source: "Source: Daily Trust, July 2026" },
  { kind: "Target", figure: "US$170.6M", what: "minimum size of the Fund of Funds: half from the Federal Government, half from private investors.", source: "Source: Daily Trust, July 2026" },
  { kind: "Target", figure: "451", what: "digital startups supported.", source: QA },
  { kind: "Target", figure: "226", what: "creative businesses financed.", source: QA },
];
const WHOLE: Measure[] = [
  { kind: "Target", figure: "6.1 million", what: "jobs, counting those created directly and indirectly over the life of the programme.", source: APPRAISAL },
  { kind: "Target", figure: "US$6.4B", what: "added to Nigeria's economy.", source: APPRAISAL },
];
const Area = ({ title, link, children }: { title: string; link?: [label: string, href: string]; children: ReactNode }) => (
  <><div className="head"><h2 className="vh">{title}</h2></div>{children}{link && <p className="funds-foot"><TextLink href={link[1]}>{link[0]}</TextLink></p>}</>
);

export default async function Results() {
  const everyone = await getDirectory(), SEE = "See the programmes in this area";
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="Results" lede="Meet the founders we have backed, and see how far we have come. A result is something we have done. A target is a promise we have made. We show you where every figure comes from." /></div>
      <Section first>
        <TabPanels label="Results by area" panels={[
          { id: "founders", label: "Founders", content: (
            <>
              <div className="head"><h2 className="vh">Founders</h2><p className="lede measure">The people behind the businesses. Open a story to see where they started and what changed.</p></div>
              <ul className="story-cards">{everyone.filter((f) => f.slug).map((f) => <FounderCard key={f.slug} f={f} show="fund" />)}</ul>
              <p className="list-after"><ButtonLink kind="ghost" href={page("stories")} arrow>See all {everyone.length} founders</ButtonLink></p>
            </>) },
          { id: "skills", label: "Enterprise and Skills", content: <Area title="Enterprise and Skills" link={[SEE, page("programmes#skills")]}><Ledger rows={SKILLS} /></Area> },
          { id: "finance", label: "Access to Finance", content: <Area title="Access to Finance" link={[SEE, page("programmes#finance")]}><Ledger rows={FINANCE} /></Area> },
          { id: "environment", label: "Enabling Environment", content: <Area title="Enabling Environment" link={["See what this area covers", page("programmes#environment")]}><div className="prose"><p>Here we work with government agencies on the Nigeria Startup Act, investment and intellectual property rules, and skills standards. No results have been published for it yet.</p></div></Area> },
          { id: "programme", label: "Whole programme", plain: true, content: <Area title="Whole programme"><Ledger rows={WHOLE} /></Area> },
        ]} />
      </Section>
      <Section inner="wrap two">
        <div>
          <Head title="What is not published yet" />
          <Reveal className="prose">
            <p>We have not yet published how many people have finished training, how many jobs have been created, how many centres have opened, or how much the debt funds have lent.</p>
            <p>Those figures will appear here, with their date and source, when we release them. Nothing on this page is an estimate.</p>
          </Reveal>
          <p className="funds-foot"><TextLink href={page("resources")}>Reports and documents</TextLink></p>
        </div>
        <ContactBox />
      </Section>
      <SeeOpenNow />
    </Page>
  );
}
