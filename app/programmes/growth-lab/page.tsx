import type { Metadata } from "next";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Link, TextLink } from "@/components/ui/Link";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "Startup Bridge: Growth Lab", description: "A 12-week accelerator with equity funding for Nigerian startups that have a working product. Dates to be announced." };

export default function GrowthLab() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Enterprise and Skills", page("programmes#skills")]]} title="Startup Bridge: Growth Lab" tone="upcoming" status="Dates to be announced" lede="A 12-week accelerator, with investment, for startups that have a working product and are ready to grow."
      facts={[{ k: "Investment", v: "Up to US$100,000", note: "For 7.5% of the company" }, { k: "Length", v: "12 weeks", note: "Mostly online" }, { k: "Places", v: "12", note: "Startups" }, { k: "Dates", v: "To come", note: "None announced yet" }]}
      action={{ href: OUT.growthLab, label: "See the full details", kind: "ink", out: true }} bar={["Upcoming", "Dates to come"]}
      panel={{ title: "Not open yet", text: "Read the full terms and questions on our Startup Bridge site.", after: <p className="ext">Opens idicestartupbridge.ng.</p> }}>
      <Block>
        <Notice reveal level={2} title="Applications are not open yet"><p>The dates have not been announced. When they are, you will apply on idicestartupbridge.ng, our Startup Bridge site.</p></Notice>
        <p className="funds-foot"><TextLink href={OUT.bridgeNews} out>Get Startup Bridge news by email</TextLink></p>
      </Block>
      <Block title="Who it is for">
        <Checks items={["You founded or co-founded a tech or tech-enabled startup, and you are aged 18 to 35.", "You have a working product, and proof that people want it: users, revenue, pilots or partnerships.", "You work in Nigeria, or are building for the Nigerian market.", "You can commit to all 12 weeks, and are willing to give up a share of the company."]} />
        <Reveal className="prose" style={{ marginTop: 20 }}><p>Still at the idea stage? <Link href={page("fund-founders-lab")}>Founders Lab</Link> is the one for you.</p></Reveal>
      </Block>
      <Block title="What you get">
        <Reveal className="prose">
          <p>Twelve weeks of workshops and mentoring. Most of it is online. You spend the first and last weeks in Lagos, and we cover your flights, accommodation and meals.</p>
          <p>We invest up to US$100,000 in each startup, paid in naira, for 7.5% of the company. Startups that do best can be considered for up to US$250,000 more if they find investors to match it.</p>
          <p>Only 12 startups are chosen.</p>
        </Reveal>
      </Block>
    </DetailPage>
  );
}
