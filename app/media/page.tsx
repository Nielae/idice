import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { ContactLink } from "@/components/site/ContactWindow";
import { Page, PageHead } from "@/components/site/Page";
import { CopyButton } from "@/components/ui/CopyButton";
import { Arrow } from "@/components/ui/Icon";
import { ButtonLink, Link, TextLink } from "@/components/ui/Link";
import { KeyRows } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Section } from "@/components/ui/Section";
import { TabPanels } from "@/components/ui/TabPanels";
import { CONTACT } from "@/content/site";
import { getFounders, type Founder } from "@/lib/content";
import { founder, page } from "@/lib/routes";
import { cx } from "@/lib/style";

export const metadata: Metadata = { title: "Media", description: "The iDICE press kit, logos and photos, and where video and newsletters will be published." };
const ABOUT = "iDICE (Investment in Digital and Creative Enterprises) is a Federal Government of Nigeria programme of about US$618 million that funds, trains and supports the country's tech and creative industries. It is implemented by the Bank of Industry and co-financed by the African Development Bank, the Agence Française de Développement, the Islamic Development Bank and the Bank of Industry.";
const LOGOS = [{ file: "/assets/logo/logo-dark.png", name: "Logo, for light backgrounds" }, { file: "/assets/logo/logo-light.png", name: "Logo, for dark backgrounds", dark: true }];

const PressKit = () => (
  <>
    <div className="head"><h2 className="vh">Press kit</h2></div>
    <div className="kit">
      <div className="kit-about"><h3 className="h3">About iDICE, in one paragraph</h3><blockquote className="kit-boiler"><p>{ABOUT}</p></blockquote><CopyButton text={ABOUT} label="Copy the paragraph" /></div>
      <ul className="kit-logos">{LOGOS.map((l) => <li key={l.file} className={cx("kit-logo", l.dark && "is-dark")}><div className="kit-logo-show"><img src={l.file} width={200} height={52} alt="" /></div><div className="kit-logo-text"><b>{l.name}</b><TextLink href={l.file} download>Download PNG</TextLink></div></li>)}</ul>
    </div>
    <KeyRows still className="keys kit-rows" rows={[
      { when: "Figures", link: <Link href={page("results#skills")}>Results and targets, each with its source</Link> },
      { when: "Interviews", link: <ContactLink topic="press">Write to us</ContactLink>, note: "Say which outlet you work for and your deadline." },
      { when: "By email", link: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>, note: "Our programme team." },
    ]} />
  </>
);
const Photos = ({ founders }: { founders: Founder[] }) => (
  <>
    <div className="head"><h2 className="vh">Photos</h2><p className="lede measure">The founders in the stories, each linking to their story.</p></div>
    <ul className="media-grid">{founders.map((f) => <li key={f.slug}><Link className="media-photo" href={founder(f.slug)}><img src={`/assets/portraits/${f.photo}-960.webp`} srcSet={`/assets/portraits/${f.photo}-480.webp 480w, /assets/portraits/${f.photo}-960.webp 960w`} sizes="(max-width: 720px) 50vw, 240px" width={480} height={600} alt={f.name} loading="lazy" /><span className="media-cap"><b>{f.name}</b><span>{f.business}, {f.place}</span></span></Link></li>)}</ul>
  </>
);

export default async function Media() {
  const { founders } = await getFounders();
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="Media" lede="Logos, a short description of the programme and photos, for anyone writing or speaking about iDICE. Video and newsletters will be published here too." /></div>
      <Section first>
        <TabPanels label="Media" panels={[
          { id: "press-kit", label: "Press kit", content: <PressKit /> },
          { id: "photos", label: "Photos", content: <Photos founders={founders} /> },
          { id: "video", label: "Video", plain: true, content: <><div className="head"><h2 className="vh">Video</h2></div><Notice title="Video is on its way"><p>Film from launches, training sessions and events will be shown here as the programme publishes it.</p></Notice></> },
          { id: "newsletters", label: "Newsletters", content: <><div className="head"><h2 className="vh">Newsletters</h2></div><Notice title="Newsletters are on their way"><p>Each newsletter will be listed here with its date, alongside the reports on the <Link href={page("resources")}>Resources</Link> page.</p></Notice></> },
        ]} />
      </Section>
      <Closing shapes="c" title="Writing about iDICE?" text="Tell the team your outlet and deadline, and they will help with facts, figures and interviews.">
        <ContactLink className="btn btn-main" topic="press">Write to the team <Arrow /></ContactLink><ButtonLink kind="ghost" href={page("news")}>Latest news</ButtonLink>
      </Closing>
    </Page>
  );
}
