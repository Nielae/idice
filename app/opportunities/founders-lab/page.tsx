import type { Metadata } from "next";
import { FoundersLabCheck } from "@/components/check/checks";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { ProgrammeRow } from "@/components/site/ProgrammeRow";
import { ButtonLink, TextLink } from "@/components/ui/Link";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { PROGRAMMES } from "@/content/programmes";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "Startup Bridge: Founders Lab", description: "Training, mentoring and non-equity grants for idea-stage founders. Applications for Cohort 2 have closed." };

export default function FoundersLab() {
  return (
    <DetailPage contact={false} trail={[["Opportunities", page("opportunities")]]} title="Startup Bridge: Founders Lab" tone="closed" status="Applications closed" lede="Training, mentoring and the chance of a grant, for founders who have an idea and want to turn it into a business investors will back."
      facts={[{ k: "Support", v: "Training and mentoring" }, { k: "Funding", v: "Grants", note: "For selected startups. No equity taken" }, { k: "Stage", v: "Idea stage" }, { k: "Next round", v: "To be announced" }]}
      action={{ href: OUT.foundersWaitlist, label: "Join the waitlist", out: true }} bar={["Closed", "Next round to come"]}
      panel={{ label: "Apply", title: "Applications are closed", text: "Join the waitlist to hear when the next round opens.", after: <><TextLink className="small" href={page("opportunities")}>See funding open now</TextLink><p className="ext">Applying to any of our funds or programmes is free.</p></> }}>
      <Block>
        <Notice reveal level={2} title="Cohort 2 applications have closed"><p>Cohort 1 founders are in training now. Join the waitlist and you will hear when the next round opens.</p></Notice>
        <div className="hero-actions"><ButtonLink kind="main" href={OUT.foundersWaitlist} arrow="out">Join the waitlist</ButtonLink><ButtonLink kind="ghost" href={OUT.foundersLab} arrow="out">See the full details</ButtonLink></div>
        <p className="zone-note">The waitlist is a Google form, linked from idicestartupbridge.ng, our Startup Bridge site.</p>
      </Block>
      <Block title="Who it is for"><Checks items={["You have an idea for a tech or creative business, or are testing one with customers.", "You are aged 18 to 35.", "Your business will run in Nigeria.", "You can commit to all 12 weeks, including the sessions, assignments and Demo Day."]} /></Block>
      <Block id="check"><FoundersLabCheck /></Block>
      <Block title="What you get">
        <Reveal className="prose">
          <p>Intensive training in building a business, mentoring from people who have done it, and introductions across Nigeria's startup community.</p>
          <p>Selected startups can qualify for a grant. A grant is money you do not repay, and we take no share of your company.</p>
        </Reveal>
      </Block>
      <Block last title="While you wait">
        <ul className="funds">
          <ProgrammeRow p={PROGRAMMES.boi} facts={[["Amount", "₦10M – ₦1B", true], ["Cost", "Max 10% a year", true]]} />
          <ProgrammeRow quiet p={{ ...PROGRAMMES.growthLab, sum: "Growth support and equity funding for startups with traction." }} facts={[["Support", "Programme and equity", true], ["Dates", "To be announced", true]]} />
        </ul>
      </Block>
    </DetailPage>
  );
}
