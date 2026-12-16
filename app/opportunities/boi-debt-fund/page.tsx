import type { Metadata } from "next";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Faq } from "@/components/ui/Faq";
import { Link, TextLink } from "@/components/ui/Link";
import { Checks } from "@/components/ui/Lists";
import { Reveal } from "@/components/ui/Reveal";
import { SECTORS } from "@/content/site";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "BOI–iDICE Debt Fund", description: "Loans from ₦10 million to ₦1 billion for Nigerian tech and creative businesses, at no more than 10% a year." };
const STEPS = [["Apply", "On the BOI portal.", "About 25 minutes"], ["Review", "The bank checks your application.", "10 working days"], ["Decision", "You hear back either way.", "Within 30 working days"], ["Money sent", "After you sign the offer.", "Within 14 working days"]];
const QUESTIONS = [
  { q: "How much can I borrow?", a: <p>Between ₦10 million and ₦1 billion. The amount you are offered depends on the bank's assessment of your business.</p> },
  { q: "What does it cost?", a: <p>Interest is no more than 10% a year on the amount you borrow. Applying is free.</p> },
  { q: "When do repayments start?", a: <p>You may be given up to 6 months before your first repayment. This pause is called a moratorium. The exact length is set out in your offer.</p> },
  { q: "Does my business have to be registered?", a: <p>Yes. You must be a registered business operating in Nigeria.</p> },
  { q: "Can I apply for both debt funds?", a: <p>Read what each fund is for and apply for the one that suits your need. This fund is a loan. The <Link href={page("fund-isdb-debt")}>IsDB–iDICE Debt Fund</Link> buys equipment and other assets for you, with no interest.</p> },
];

export default function BoiDebtFund() {
  return (
    <DetailPage debt trail={[["Opportunities", page("opportunities")]]} title="BOI–iDICE Debt Fund" tone="open" status="Applications open" lede="An affordable loan for tech and creative businesses that are trading and ready to grow."
      facts={[{ k: "Amount", v: <span className="money">₦10M – ₦1B</span>, num: true }, { k: "Cost", v: "Max 10% a year", note: "Interest on what you borrow", num: true }, { k: "Repay over", v: "Up to 5 years", num: true }, { k: "Breathing space", v: "Up to 6 months", note: "A pause before repayments start", num: true }]}
      action={{ href: page("how-to-apply?need=boi#check"), label: "Check if you qualify" }} bar={["Free to apply", "About 25 minutes"]}
      panel={{ label: "Apply", title: "Ready to apply?", text: "It takes about 25 minutes. You can save your application and come back to it.", after: <><p className="ext">Applying is free. You apply on idice.boi.ng, the Bank of Industry's official portal.</p><TextLink className="small" href={OUT.boiPortal} out>Skip the check and apply</TextLink></> }}>
      <Block id="who" title="Who it is for">
        <Checks items={["Your business is registered in Nigeria.", "It is a tech or creative business.", "It is already trading and can show it is growing."]} />
        <details className="more" id="sectors"><summary>See all {SECTORS.length} eligible sectors<span className="plus" aria-hidden="true">+</span></summary><ul>{SECTORS.map((s) => <li key={s}>{s}</li>)}</ul></details>
      </Block>
      <Block title="What you can use it for">
        <Reveal className="prose">
          <p>Use the loan to grow the business: expand your operations, buy equipment and other assets, increase your capacity, or take on larger contracts.</p>
          <p>It is provided by the Bank of Industry on behalf of the Federal Government of Nigeria, from a fund of US$45 million.</p>
        </Reveal>
      </Block>
      <Block id="need" title="What you will need">
        <Checks items={["CAC registration certificate", "Bank statements for the last 12 months", "A one-page business plan", "Valid ID for each director", "Tax identification number"]} />
        <p className="funds-foot"><TextLink href={page("how-to-apply#documents")}>More about each document</TextLink></p>
      </Block>
      <section className="block">
        <h2 className="h2" style={{ marginBottom: 44 }}>How it works, and how long it takes</h2>
        <ol className="steps">{STEPS.map(([name, text, time]) => <li key={name}><h3 className="h3">{name}</h3><p>{text}</p><span className="days">{time}</span></li>)}</ol>
      </section>
      <Block title="Questions about this fund"><Faq items={QUESTIONS} /></Block>
    </DetailPage>
  );
}
