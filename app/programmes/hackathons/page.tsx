import type { Metadata } from "next";
import { ContactTextLink } from "@/components/site/ContactWindow";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Ledger } from "@/components/ui/Ledger";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Hackathons and Creathons", description: "Challenge events for Nigerian tech and creative talent, with mentoring for the winners. Dates to be announced." };

export default function Hackathons() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Enterprise and Skills", page("programmes#skills")]]} title="Hackathons and Creathons" tone="upcoming" status="Dates to be announced" lede="Challenge events where teams build a product or a creative work in a few days. Winners get mentoring and a route into further support."
      facts={[{ k: "Hackathons", v: "Tech", note: "For developers and designers" }, { k: "Creathons", v: "Creative", note: "Film, animation, gaming, music and design" }, { k: "Dates", v: "To come", note: "None announced yet" }, { k: "Winners get", v: "Mentoring", note: "And a route into incubation" }]}
      action={{ href: page("opportunities"), label: "See what is open", kind: "ink" }} bar={["Upcoming", "Dates to come"]}
      panel={{ title: "Dates to come", text: "Events will appear on the Opportunities page when they are announced.", after: <ContactTextLink topic="question">Ask us</ContactTextLink> }}>
      <Block><Notice reveal level={2} title="No dates have been announced"><p>When an event is announced it will appear on the Opportunities page, with its date, place and how to enter.</p></Notice></Block>
      <Block title="How they work">
        <Reveal className="prose">
          <p>A hackathon sets a problem and gives teams a short time to build a working answer to it. A creathon does the same for creative work, such as a short film, a game or a design.</p>
          <p>Teams present what they made. The winners get mentoring, and can move into incubation: longer support to turn the idea into a business.</p>
        </Reveal>
      </Block>
      <Block title="Who it is for"><Checks items={["Developers, designers and other tech talent.", "People who work in film, animation, gaming, music or design.", "Teams, or people willing to join one at the event."]} /></Block>
      <Block title="Progress so far">
        <Ledger still rows={[{ kind: "Target", figure: "10", what: "hackathons and challenge competitions over the life of the programme.", source: "Source: African Development Bank appraisal report, 2021" }]} />
        <p className="src-note">No event has been reported as held yet.</p>
      </Block>
    </DetailPage>
  );
}
