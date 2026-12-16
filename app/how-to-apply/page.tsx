import type { Metadata } from "next";
import { Fragment } from "react";
import { DebtFundCheck } from "@/components/check/checks";
import { Closing } from "@/components/site/Closing";
import { ContactLink } from "@/components/site/ContactWindow";
import { Crumbs, Page, PageHead } from "@/components/site/Page";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink, Link } from "@/components/ui/Link";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { OFFICIAL } from "@/content/site";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = {
  title: "How to apply for a debt fund",
  description: "Check you qualify, see the steps and timings, and gather your documents before you apply to an iDICE debt fund.",
};
const STEPS = [
  { name: "Apply", text: "Go to idice.boi.ng, choose “Express Interest” and allow your location when it asks. Then fill in the form and upload your documents. You can save it and come back.", time: "About 25 minutes" },
  { name: "Review", text: "The bank checks your application and may ask you a question or two.", time: "10 working days" },
  { name: "Decision", text: "You get a written answer. If it is no, the bank tells you why.", time: "Within 30 working days" },
  { name: "Money sent", text: "Once you sign the offer, the money goes to your business account.", time: "Within 14 working days" },
];
const DOCUMENTS = [
  { icon: "certificate", name: "CAC registration certificate", text: "The certificate you received when you registered the business." },
  { icon: "bank", name: "Bank statements for the last 12 months", text: "From the business account, as PDF files." },
  { icon: "document-text", name: "A one-page business plan", text: "What you do, who buys it, and what the money is for." },
  { icon: "id-card", name: "Valid ID for each director", text: "National ID card, passport or driver's licence." },
  { icon: "receipt", name: "Tax identification number (TIN)", text: "The number on your tax registration." },
];

export default function HowToApply() {
  return (
    <Page>
      <div className="wrap">
        <Crumbs trail={[["Opportunities", page("opportunities")]]} here="How to apply for a debt fund" />
        <PageHead title="How to apply for a debt fund" lede="This guide covers the BOI–iDICE and IsDB–iDICE Debt Funds. See if you qualify, what to have ready, and how long each stage takes.">
          <p className="note-line">Looking for training or startup support? See <Link href={page("programme-skills-to-jobs")}>Skills to Jobs</Link> or <Link href={page("fund-founders-lab")}>Founders Lab</Link>.</p>
        </PageHead>
      </div>

      <Section id="check" first><DebtFundCheck /></Section>

      <Section>
        <Head title="The steps, and how long each takes" lede="You apply on the Bank of Industry's portal. The bank reviews your application and makes the decision.">
          <p className="note-line">For the IsDB–iDICE Debt Fund, you can also apply through Lotus Bank, SunTrust Bank or Summit Bank. The fund buys the equipment for you, so no money is sent to your account.</p>
        </Head>
        <Reveal as="ol" className="flowline is-steps">
          {STEPS.map((s, i) => (
            <li key={s.name} className={i === STEPS.length - 1 ? "is-us" : undefined}>
              <div className="flow-head"><span className="flow-ic num" aria-hidden="true">{i + 1}</span><h3>{s.name}</h3></div><p>{s.text}</p><span className="days">{s.time}</span>
            </li>
          ))}
        </Reveal>
      </Section>

      <Section id="documents">
        <Head title="What to have ready" lede="Five documents. Have them as PDF files or clear photos before you start." />
        <Reveal as="ul" className="docs">{DOCUMENTS.map((d) => <li key={d.name}><Icon name={d.icon} size={24} /><span><b>{d.name}</b><small>{d.text}</small></span></li>)}</Reveal>
      </Section>

      <Section inner="wrap two">
        <div>
          <Head title="After you apply" />
          <Reveal className="prose">
            <p>You get an email straight away to confirm the bank has your application, with a reference number. Keep it.</p>
            <p>To see how far your application has got, go back to the portal and enter your phone number or RC number.</p>
            <p>If the bank needs anything more, it will email you. Reply quickly to keep things moving.</p>
          </Reveal>
        </div>
        <Notice reveal tone="warn" level={2} title="Applying is free">
          <p>We will never ask you for a fee to apply, to be considered or to speed things up, and neither will the Bank of Industry.</p>
          <p>The only official sites are {OFFICIAL.map((s, i) => <Fragment key={s}>{i ? (i === OFFICIAL.length - 1 ? " and " : ", ") : ""}<b>{s}</b></Fragment>)}. If anyone asks you for money, <ContactLink topic="fraud">report it</ContactLink>.</p>
        </Notice>
      </Section>

      <Closing shapes="b" title="Got everything? Start your application." text="It takes about 25 minutes, and you can save it and come back.">
        <ButtonLink kind="main" href={OUT.boiPortal} arrow="out">Start application</ButtonLink><ButtonLink kind="ghost" href="#check">Check if I qualify</ButtonLink>
      </Closing>
    </Page>
  );
}
