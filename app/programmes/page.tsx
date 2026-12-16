import type { Metadata } from "next";
import { SeeOpenNow } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { ProgrammeList } from "@/components/site/ProgrammeRow";
import { TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { TabPanels } from "@/components/ui/TabPanels";
import { AREAS } from "@/content/programmes";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Programmes", description: "Every iDICE programme, who it is for and whether it is open, in three areas: Enterprise and Skills, Access to Finance, and Enabling Environment." };

export default function Programmes() {
  const panels = AREAS.map((a) => ({
    id: a.id, label: a.name, icon: a.icon, plain: a.programmes.every((p) => !p.href),
    content: (
      <>
        <div className="comp-head"><div><h2 className="vh">{a.name}</h2><p>{a.text}</p><p>{a.detail}</p></div><dl className="comp-fig"><dt>Budget</dt><dd className="num">{a.budget}</dd></dl></div>
        <ProgrammeList cards list={a.programmes} />
      </>
    ),
  }));
  return (
    <Page>
      <div className="wrap"><PageHead roomy className="is-wide" title="Our programmes" lede="We offer training, funding and support for Nigeria's tech and creative industries. Choose an area to see its programmes, who each one is for and whether it is open." /></div>
      <Section first><TabPanels label="Programmes by component" panelClass="comp" panels={panels} /></Section>
      <Section first inner="wrap two">
        <div>
          <Head title="How we are run" />
          <Reveal className="prose">
            <p>We are the Programme Coordination Unit that runs iDICE inside the Bank of Industry. The African Development Bank, Agence Française de Développement and the Islamic Development Bank co-finance it with the Federal Government.</p>
            <p>We report on results, publish our procurement notices, and run a complaints desk open to anyone our work affects.</p>
          </Reveal>
          <p className="funds-foot"><TextLink href={page("about")}>About iDICE and who funds it</TextLink></p>
        </div>
        <ContactBox />
      </Section>
      <SeeOpenNow shapes="c" />
    </Page>
  );
}
