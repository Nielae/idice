import type { Metadata } from "next";
import { ContactTextLink } from "@/components/site/ContactWindow";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Ledger } from "@/components/ui/Ledger";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "ICE Centres", description: "Innovation centres being set up in Nigerian universities and polytechnics, for students, staff and local businesses." };

export default function IceCentres() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Enterprise and Skills", page("programmes#skills")]]} title="ICE Centres" tone="upcoming" status="Being set up" lede="Innovation centres in universities and polytechnics, where students can learn digital and creative skills, build a business idea and meet employers."
      facts={[{ k: "Centres planned", v: "66", note: "Target" }, { k: "Where", v: "On campus", note: "Universities and polytechnics" }, { k: "For", v: "Students", note: "And staff and nearby businesses" }, { k: "Applications", v: "None", note: "We choose the campuses" }]}
      action={{ href: page("opportunities"), label: "See what is open", kind: "ink" }} bar={["Being set up", "No applications"]}
      panel={{ title: "No open call", text: "Centres will be listed here as they open.", after: <ContactTextLink topic="question">Ask us</ContactTextLink> }}>
      <Block><Notice reveal level={2} title="There is nothing to apply for yet"><p>We choose campuses after a review of what each one needs. When centres open, they will be listed here with their address and what they offer.</p></Notice></Block>
      <Block title="What a centre is">
        <Reveal className="prose">
          <p>ICE stands for Innovation and Creativity Enterprise. A centre is an equipped space on campus for training, for turning ideas into businesses, and for work between the institution and employers.</p>
          <p>Each centre is hosted by its university or polytechnic.</p>
        </Reveal>
      </Block>
      <Block title="Who it is for">
        <Checks items={[<><b>Students.</b> Training, equipment and support for a business idea, on your own campus.</>, <><b>Universities and polytechnics.</b> A centre is hosted and run by the institution.</>, <><b>Businesses.</b> A place to work with students and researchers.</>]} />
      </Block>
      <Block title="Progress so far">
        <Ledger still rows={[{ kind: "Target", figure: "66", what: "centres in universities and polytechnics.", source: "Source: idice.ng questions page, 2026" }]} />
        <p className="src-note">No centre has been announced as open yet.</p>
      </Block>
    </DetailPage>
  );
}
