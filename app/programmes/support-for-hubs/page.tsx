import type { Metadata } from "next";
import { ContactTextLink } from "@/components/site/ContactWindow";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Ledger } from "@/components/ui/Ledger";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Support for hubs", description: "Training and one-to-one support for Nigerian innovation hubs, accelerators and incubators. A call is to come." };

export default function SupportForHubs() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Enterprise and Skills", page("programmes#skills")]]} title="Support for hubs" tone="upcoming" status="Call to come" lede="Training and one-to-one support for the hubs, accelerators and incubators that help founders, so they can help more of them, and help them better."
      facts={[{ k: "For", v: "Hubs", note: "Accelerators and incubators too" }, { k: "Places", v: "At least 40", note: "In the first round" }, { k: "Support", v: "Training", note: "And one-to-one help" }, { k: "Status", v: "Call to come", note: "Provider being appointed" }]}
      action={{ href: page("opportunities"), label: "See what is open", kind: "ink" }} bar={["Upcoming", "Call to come"]}
      panel={{ title: "Call to come", text: "The call for hubs will appear on the Opportunities page.", after: <ContactTextLink topic="question">Ask us</ContactTextLink> }}>
      <Block><Notice reveal level={2} title="The call for hubs has not opened yet"><p>The Bank of Industry is appointing the provider who will deliver the training. The call for hubs will appear on the Opportunities page.</p></Notice></Block>
      <Block title="What it offers">
        <Reveal className="prose">
          <p>Hubs, accelerators and incubators are the organisations founders turn to first. This programme trains their staff and works with each one on what it most needs to improve.</p>
          <p>At least 40 organisations will be chosen for the first round.</p>
        </Reveal>
      </Block>
      <Block title="Who it is for"><Checks items={["Innovation hubs.", "Accelerators and incubators.", "Other organisations whose main work is supporting new businesses."]} /></Block>
      <Block title="Progress so far">
        <Ledger still rows={[
          { kind: "Result", figure: "15 July 2026", what: "The terms for the training provider were published.", source: "Source: Bank of Industry notice, July 2026" },
          { kind: "Target", figure: "75", what: "hubs, accelerators and incubators strengthened over the life of the programme.", source: "Source: idice.ng questions page, 2026" },
        ]} />
      </Block>
    </DetailPage>
  );
}
