import type { Metadata } from "next";
import { SeeOpenNow } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink, Link, TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { ThemeImage } from "@/components/ui/ThemeImage";
import { AREAS } from "@/content/programmes";
import { OUT, page } from "@/lib/routes";
import { vars } from "@/lib/style";

export const metadata: Metadata = { title: "About iDICE", description: "What iDICE is, who pays for it, who runs it and how to raise a concern." };

/** What About adds to each area: a closer look, and where its button goes. */
const MORE: Record<string, [text: string, button: string]> = {
  skills: ["People aged 15 to 35 train for free and get help finding work. Founders get mentoring and grants when a round opens, and 66 innovation centres are planned.", "See skills programmes"],
  finance: ["Two debt funds are open to businesses that are already trading. Grants for early founders come in rounds, and equity will come through professional fund managers.", "See finance programmes"],
  environment: ["We help put the Nigeria Startup Act into practice and work on a national framework for ICT qualifications. There is nothing to apply for, but the results affect every business.", "See our policy work"],
};
/** Who pays, in millions of US dollars. The bar is drawn from these figures. */
type Payer = { name: string; sum: number; hue: number; logo?: string; note?: string };
const FUNDERS: { title: string; total: string; payers: Payer[] }[] = [
  { title: "Government and development banks", total: "US$401.0M", payers: [
    { name: "African Development Bank", sum: 170, hue: 1, logo: "afdb" }, { name: "Agence Française de Développement", sum: 116, hue: 2, logo: "afd", note: "A loan of €100 million" },
    { name: "Islamic Development Bank", sum: 70, hue: 4, logo: "isdb" }, { name: "Federal Government of Nigeria", sum: 45, hue: 5, logo: "fgn-arms", note: "Through the Bank of Industry" }] },
  { title: "Private money", total: "US$216.7M", payers: [
    { name: "Private investors", sum: 208, hue: 6, note: "Expected to invest alongside the Government in the DICE Funds" }, { name: "Fund managers", sum: 8.7, hue: 7 }] },
];
const PARTNERS = [["Training providers", "Skills to Jobs"], ["Universities and polytechnics", "ICE Centres"], ["Fund managers", "DICE Funds"]];
const OVERSIGHT = [["Public reporting", "Regular reports, accountable to the public."], ["Shared oversight", "Government, development partners and the private sector all take part."], ["Tracked results", "Clear milestones, measured throughout."]];
const QUESTIONS = [
  { q: "Does it cost anything to apply?", a: <p>No. Applying to any of our funds or programmes is free. We will never ask you to pay a fee to apply or to speed up your application, and neither will anyone at the Bank of Industry.</p> },
  { q: "Who can take part?", a: <><p>It depends on the programme. Between them they cover startups, creative businesses, young people looking for skills and work, innovation hubs, universities and polytechnics.</p><p>The <Link href={page("programmes")}>Programmes page</Link> shows who each one is for.</p></> },
  { q: "Which websites are official?", a: <p>There are four: idice.ng is our website, idice.boi.ng is the Bank of Industry's portal for debt fund applications, idicestartupbridge.ng is for Founders Lab and Growth Lab, and grm.idice.ng is for complaints.</p> },
  { q: "How do I raise a concern?", a: <><p>Use our complaints desk at <a href={OUT.complaints}>grm.idice.ng</a>. You can complain without giving your name, and you get a number to track your complaint.</p><p>To report fraud or corruption, you can also write directly to the African Development Bank at <a href="mailto:whistleblowing@afdb.org">whistleblowing@afdb.org</a>.</p></> },
];
const Step = ({ icon, title }: { icon: string; title: string }) => <div className="flow-head"><span className="flow-ic"><Icon name={icon} size={22} /></span><h3>{title}</h3></div>;

export default function About() {
  return (
    <Page>
      <div className="wrap">
        <PageHead roomy className="about-top" title="About iDICE" lede="iDICE is a Federal Government of Nigeria programme that funds, trains and supports the country's tech and creative industries. The name stands for Investment in Digital and Creative Enterprises.">
          <ThemeImage picture="about-art" dark="/assets/about/team-dark.svg" src="/assets/about/team-light.svg" width={936} height={505} alt="" />
        </PageHead>
      </div>

      <Section first inner="wrap split">
        <Reveal className="head"><h2 className="h1">Why iDICE exists</h2><p className="lede">Nigeria has one of the world's largest youth populations and a fast-growing digital economy. But people building tech and creative businesses still face three problems.</p></Reveal>
        <Reveal as="ul" className="whys"><li>Too little early funding</li><li>Not enough places to build</li><li>Gaps in skills and support</li></Reveal>
      </Section>

      <Section>
        <Head title="What we do" />
        <Reveal className="areas">
          {AREAS.map((a) => (
            <div key={a.id} className="area">
              <Icon name={a.icon} size={28} /><h3 className="h3">{a.name}</h3>
              <p className="area-lead">{a.text}</p><p>{MORE[a.id][0]}</p>
              <p className="area-sum"><b className="num">{a.budget}</b> budget</p>
              <ButtonLink kind="ghost" small href={page(`programmes#${a.id}`)}>{MORE[a.id][1]}</ButtonLink>
            </div>
          ))}
        </Reveal>
      </Section>

      <Section className="wash shapes shapes-c">
        <Head title="Who pays for it" lede="The Federal Government, three development banks and private money." />
        <Reveal className="pay">
          <p className="pay-total"><b className="num">US$617.7 million</b> in total</p>
          <div className="pay-bar" aria-hidden="true">{FUNDERS.flatMap((g) => g.payers).map((p) => <span key={p.name} style={vars({ "--c": `var(--mc-${p.hue})` }, { flexGrow: p.sum })} />)}</div>
          <div className="pay-groups">
            {FUNDERS.map((g) => (
              <div key={g.title} className="pay-group">
                <div className="pay-head"><h3 className="h3">{g.title}</h3><b className="num">{g.total}</b></div>
                <ul>{g.payers.map((p) => (
                  <li key={p.name} style={vars({ "--c": `var(--mc-${p.hue})` })}>
                    {p.logo && <span className="pay-logo"><img src={`/assets/partners/${p.logo}.png`} alt="" loading="lazy" /></span>}
                    <span className="pay-who"><b>{p.name}</b>{p.note && <small>{p.note}</small>}</span><span className="pay-sum num">US${p.sum.toFixed(1)}M</span>
                  </li>
                ))}</ul>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section>
        <Head title="Who runs it" lede="We are the Programme Coordination Unit that runs iDICE inside the Bank of Industry. We will add our team's names and roles here soon." />
        <Reveal as="ol" className="flowline">
          <li><Step icon="money" title="Our funders" /><p>The Federal Government, three development banks and private investors put in the money.</p></li>
          <li className="is-us"><Step icon="bank" title="Our team" /><p>At the Bank of Industry, we manage the money, appoint the partners who deliver each programme, and report on results.</p><TextLink href={page("results#skills")}>See our results</TextLink></li>
          <li><Step icon="people" title="Our partners" /><p>Organisations across Nigeria deliver each programme with us.</p>
            <table><thead><tr><th scope="col">Partner</th><th scope="col">What they deliver</th></tr></thead><tbody>{PARTNERS.map(([who, what]) => <tr key={who}><th scope="row">{who}</th><td>{what}</td></tr>)}</tbody></table>
          </li>
        </Reveal>
        <Reveal className="oversight"><h3>How it is overseen</h3><dl>{OVERSIGHT.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Reveal>
      </Section>

      <Section id="faq" inner="wrap two"><div><Head title="Frequently asked questions" /><Faq items={QUESTIONS} /></div><ContactBox /></Section>
      <SeeOpenNow />
    </Page>
  );
}
