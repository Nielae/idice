import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { ProgrammeList } from "@/components/site/ProgrammeRow";
import { ButtonLink, TextLink } from "@/components/ui/Link";
import { KeyRows } from "@/components/ui/Lists";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { PROGRAMMES as P } from "@/content/programmes";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "For partners", description: "Information for implementing partners, investors, fund managers and development partners working with iDICE." };

export default function Partners() {
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="For partners" lede="For organisations that deliver, fund or invest alongside iDICE. If you want funding or training for yourself, start with Opportunities." /></div>
      <Section first>
        <Head title="Find your route" />
        <Reveal className="quick">
          <TextLink href="#deliver">Universities, polytechnics, hubs and training providers</TextLink>
          <TextLink href="#invest">Fund managers and investors</TextLink>
          <TextLink href="#funders">Development partners</TextLink>
          <TextLink href="#notices">Procurement notices</TextLink>
          <TextLink href={page("opportunities")}>Founders and young people: see opportunities</TextLink>
          <TextLink href={page("news")}>Press</TextLink>
        </Reveal>
      </Section>
      <Section id="deliver">
        <Head title="Delivering a programme" />
        <Reveal className="prose">
          <p>We work through partners. Training providers deliver Skills to Jobs in each zone. Universities and polytechnics host ICE Centres. Hubs and accelerators receive training and support of their own.</p>
          <p>Partners are appointed through published notices. We choose the institutions that host a centre after a review of what each campus needs.</p>
        </Reveal>
        <ProgrammeList gap list={[P.skills, P.iceCentres, P.hubs]} />
      </Section>
      <Section id="invest">
        <Head title="Investing alongside iDICE" />
        <Reveal className="prose">
          <p>The DICE Funds invest equity in tech and creative startups through professional fund managers. The Federal Government invests alongside private investors and takes losses first, up to an agreed share.</p>
          <p>Fund managers are appointed through published notices. Private investors can write to us to start a conversation.</p>
        </Reveal>
        <ProgrammeList gap list={[P.diceFunds]} />
      </Section>
      <Section id="funders" className="wash shapes shapes-a">
        <Head title="For development partners" lede="Results, documents and notices, no more than two clicks from here." />
        <Reveal className="quick">
          <TextLink href={page("results#skills")}>Results and targets, with sources</TextLink>
          <TextLink href={page("resources")}>Programme documents</TextLink>
          <TextLink href="#notices">Procurement notices</TextLink>
          <TextLink href={OUT.complaints} out>The complaints desk</TextLink>
        </Reveal>
        <p className="src-note">A link to our monitoring system will be added here for partners who have an account.</p>
      </Section>
      <Section id="notices" inner="wrap two">
        <div>
          <Head title="Procurement notices" />
          <KeyRows rows={[
            { when: "15 Jul 2026", link: <a href={OUT.hubsTerms}>Training provider for hubs and accelerators: terms of reference</a>, note: "Bank of Industry. PDF." },
            { when: "27 Apr 2026", link: <a href={OUT.creativeFundTerms}>Creative Fund manager: terms of reference</a>, note: "Bank of Industry. PDF." },
          ]} />
          <p className="src-note">Notices are published by the Bank of Industry. Check each notice for its own deadline.</p>
        </div>
        <ContactBox />
      </Section>
      <Closing shapes="b" title="Want to work with us?" text="Write to us and say what your organisation does."><ButtonLink kind="main" href={page("contact")} arrow>Contact the team</ButtonLink></Closing>
    </Page>
  );
}
