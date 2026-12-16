import type { Metadata } from "next";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Faq } from "@/components/ui/Faq";
import { TextLink } from "@/components/ui/Link";
import { Checks } from "@/components/ui/Lists";
import { Reveal } from "@/components/ui/Reveal";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "IsDB–iDICE Debt Fund", description: "Non-interest, Sharia-compliant finance for equipment and other assets, for Nigerian tech and creative businesses." };
const QUESTIONS = [
  { q: "Is this fund only for Muslims?", a: <p>No. It is open to all eligible Nigerian tech and creative businesses, whatever the owner's faith or background.</p> },
  { q: "What can the finance be used for?", a: <p>Mainly productive business assets: equipment, technology, creative infrastructure and similar items.</p> },
  { q: "How is it different from the BOI–iDICE Debt Fund?", a: <p>The BOI fund is a loan with interest of no more than 10% a year. This fund charges no interest. The cost is a markup agreed at the start.</p> },
  { q: "Can I apply through a bank?", a: <p>Yes. Lotus Bank, SunTrust Bank and Summit Bank take applications. More banks may join.</p> },
];

export default function IsdbDebtFund() {
  return (
    <DetailPage debt trail={[["Opportunities", page("opportunities")]]} title="IsDB–iDICE Debt Fund" tone="open" status="Applications open" lede="Finance with no interest, for the equipment and other assets your business needs to grow. Open to every eligible Nigerian, whatever their faith."
      facts={[{ k: "Pays for", v: "Equipment and assets" }, { k: "Cost", v: "No interest", note: "You pay an agreed price, in instalments" }, { k: "Fund size", v: "US$65M", num: true }, { k: "Apply through", v: "The portal or a partner bank" }]}
      action={{ href: page("how-to-apply?need=isdb#check"), label: "Check if you qualify" }} bar={["Free to apply", "About 25 minutes"]}
      panel={{ label: "Apply", title: "Ready to apply?", text: "It takes about 25 minutes. You can save your application and come back to it.", after: <><p className="ext">Applying is free. You apply on idice.boi.ng, the Bank of Industry's official portal.</p><TextLink className="small" href={OUT.boiPortal} out>Skip the check and apply</TextLink></> }}>
      <Block title="How it works">
        <Reveal className="prose">
          <p>The fund buys the asset you need and sells it to you at an agreed price, which you pay in instalments. The price includes a markup that is fixed and shown to you at the start. This arrangement is called Murabaha.</p>
          <p>It was set up by the Federal Government of Nigeria with the Islamic Development Bank.</p>
        </Reveal>
      </Block>
      <Block id="who" title="Who it is for"><Checks items={["Your business is registered in Nigeria.", "It is a tech or creative business.", "You need equipment, technology or other productive assets."]} /></Block>
      <Block title="Where to apply"><Reveal className="prose"><p>Apply on idice.boi.ng, the Bank of Industry's official portal, or through one of the partner banks: Lotus Bank, SunTrust Bank or Summit Bank.</p></Reveal></Block>
      <Block title="Questions about this fund"><Faq items={QUESTIONS} /></Block>
    </DetailPage>
  );
}
