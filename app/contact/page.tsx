import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { ContactForm, ContactLink } from "@/components/site/ContactWindow";
import { Page, PageHead } from "@/components/site/Page";
import { ButtonLink } from "@/components/ui/Link";
import { KeyRows } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Head, Section } from "@/components/ui/Section";
import { CONTACT, officialSites } from "@/content/site";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "Contact", description: "How to reach the iDICE team, the Bank of Industry's fund team and the complaints desk." };
const Mail = ({ to }: { to: string }) => <a href={`mailto:${to}`}>{to}</a>;

export default function ContactPage() {
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="Contact" lede="Choose what your message is about, so it reaches the right people first time. We reply within 2 working days." /></div>
      <Section first>
        <Head title="Who to write to" />
        <KeyRows className="keys" rows={[
          { when: "A general question", link: <Mail to={CONTACT.email} />, note: "Our programme team" },
          { when: "A debt fund application", link: <Mail to={CONTACT.debtEmail} />, note: "The Bank of Industry's team, for the BOI–iDICE and IsDB–iDICE debt funds" },
          { when: "By phone", link: <a href={CONTACT.tel}>{CONTACT.phone}</a>, note: "The Bank of Industry's contact centre, for debt fund applications" },
          { when: "Partnership or investment", link: <Mail to={CONTACT.email} />, note: "Say what your organisation does and what you have in mind" },
          { when: "A complaint", link: <a href={OUT.complaints}>{CONTACT.grm}</a>, note: "The iDICE complaints desk. You can complain without giving your name, and track your complaint" },
          { when: "Fraud or corruption", link: <Mail to="whistleblowing@afdb.org" />, note: "Goes directly to the African Development Bank, independently of us" },
        ]} />
      </Section>
      <section className="section" id="write" aria-labelledby="write-h"><div className="wrap"><ContactForm /></div></section>
      <Section className="wash shapes shapes-b">
        <Notice tone="warn" icon="info-circle" title="We will never ask you for money"><p>Applying to every one of our funds and programmes is free. The only official sites are {officialSites}. If anyone asks you to pay, <ContactLink topic="fraud">report it</ContactLink>.</p></Notice>
      </Section>
      <Closing shapes="c" title="Looking for something to apply for?" text="See every call, with who it is for and whether it is open."><ButtonLink kind="main" href={page("opportunities")} arrow>See opportunities</ButtonLink></Closing>
    </Page>
  );
}
