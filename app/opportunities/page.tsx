import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { ProgrammeList } from "@/components/site/ProgrammeRow";
import { ButtonLink } from "@/components/ui/Link";
import { Head, Section } from "@/components/ui/Section";
import { PROGRAMMES as P } from "@/content/programmes";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Opportunities", description: "Every iDICE call in one list: what is open now, what opens next and what has closed, with who each is for." };

export default function Opportunities() {
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="Opportunities" lede="Every call across the programme. Each row shows who it is for and whether it is open. Applying to any of them is free." /></div>
      <Section first><Head title="Open now" /><ProgrammeList list={[P.skills, P.boi, P.isdb]} /></Section>
      <Section><Head title="Opening next" lede="These have been announced but are not taking applications yet." /><ProgrammeList list={[P.growthLab, P.iceCentres, P.hackathons, P.hubs, P.diceFunds]} /></Section>
      <Section><Head title="Closed" /><ProgrammeList list={[P.foundersLab]} /></Section>
      <Section className="wash shapes shapes-c" inner="wrap two">
        <div>
          <Head title="Applying for a debt fund?" lede="Check you qualify, see how long each step takes, and gather your documents before you start." />
          <div className="hero-actions" style={{ marginTop: 0 }}><ButtonLink kind="ink" href={page("how-to-apply")} arrow>How to apply for a fund</ButtonLink></div>
        </div>
        <ContactBox />
      </Section>
      <Closing title="Nothing here for you yet?" text="See everything we do, and what each part will open next."><ButtonLink kind="main" href={page("programmes")} arrow>The whole programme</ButtonLink></Closing>
    </Page>
  );
}
