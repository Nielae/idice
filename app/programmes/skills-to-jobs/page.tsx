import type { Metadata } from "next";
import { SkillsCheck } from "@/components/check/checks";
import { ZonePicker } from "@/components/check/ZonePicker";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Ledger } from "@/components/ui/Ledger";
import { Checks } from "@/components/ui/Lists";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Skills to Jobs", description: "Free digital, creative and workplace training for Nigerians aged 15 to 35, with help finding work. Applications are open." };

export default function SkillsToJobs() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Enterprise and Skills", page("programmes#skills")]]} title="Skills to Jobs" tone="open" status="Open for applications" lede="Free training in digital, creative and workplace skills for young Nigerians, with help finding work afterwards."
      facts={[{ k: "Cost", v: "Free" }, { k: "Age", v: "15 to 35" }, { k: "Places", v: "300,000", note: "Target, across six zones" }, { k: "Where", v: "Six zones", note: "You apply for the zone you live in" }]}
      action={{ href: "#apply", label: "Apply for a place" }} bar={["Open", "Free to apply"]}
      panel={{ title: "Applications are open", text: "Choose your state and we will open the right form.", after: <p className="ext">Applying is free.</p> }}>
      <Block id="apply" title="Apply for your zone">
        <Reveal className="prose"><p>Each of the six zones has its own form. Tell us your state and we will take you to the right one. Applying is free, and we will never ask you for money to get a place.</p></Reveal>
        <ZonePicker />
        <p className="zone-note">The forms are on activityinfo.org, the service that collects Skills to Jobs applications.</p>
      </Block>
      <Block title="What to have ready">
        <Checks items={["Your National Identification Number (NIN).", "A passport photograph.", "A photo or scan of your ID, such as a driver's licence, voter's card or passport.", "Your phone number, WhatsApp number, email and home address.", "Your CV or examples of your work, if you have any. You can apply without them."]} />
      </Block>
      <Block title="Who it is for">
        <Checks items={["You are a Nigerian citizen, aged 15 to 35.", "You live in Nigeria.", "You want to learn digital or creative skills and use them to find work."]} />
        <Reveal className="prose" style={{ marginTop: 20 }}><p>Women and people with disabilities are encouraged to apply. At least 4 in every 10 places are meant for women.</p></Reveal>
      </Block>
      <Block id="check"><SkillsCheck /></Block>
      <Block title="What you get">
        <Reveal className="prose">
          <p>Free training in digital, creative and workplace skills, taught partly online and partly in person.</p>
          <p>After training, we help you look for work. This includes jobs in outsourcing: work done from Nigeria for companies elsewhere, such as customer support and data services. We aim to link at least 8 in every 10 trainees to a job.</p>
        </Reveal>
      </Block>
      <Block title="After you apply"><Reveal className="prose"><p>Each zone has its own training partners. The partner for your zone will contact you about the next step.</p></Reveal></Block>
      <Block title="Progress so far">
        <Ledger still rows={[
          { kind: "Result", figure: "6 zones", what: "Skills to Jobs opened in every zone on 29 September 2026.", source: "Source: Nairametrics, 29 September 2026" },
          { kind: "Result", figure: "50,000", what: "young people mobilised in the North-Central zone, where orientation began on 30 November 2026.", source: "Source: Nairametrics, 4 December 2026" },
          { kind: "Target", figure: "300,000", what: "young people trained across the six zones: 50,000 in each.", source: "Source: idice.ng, Skills to Jobs page, 2026" },
        ]} />
      </Block>
    </DetailPage>
  );
}
