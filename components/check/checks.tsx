"use client";
import { ContactLink } from "@/components/site/ContactWindow";
import { ButtonLink } from "@/components/ui/Link";
import { SECTORS } from "@/content/site";
import { OUT, page } from "@/lib/routes";
import { Check, type Question } from "./Check";

const ALL = <ButtonLink kind="ghost" href={page("opportunities")}>See all opportunities</ButtonLink>;
const ONLY_ALL = <ButtonLink kind="ink" href={page("opportunities")} arrow>See all opportunities</ButtonLink>;
const ELSE = "Something else we offer may suit you better.", FOUR = "Four quick questions. Nothing is saved or sent.";

/* ---- The two debt funds */
const DEBT: Question[] = [
  { key: "registered", ask: "Is your business registered with the Corporate Affairs Commission (CAC)?", why: "Your business needs to be registered with the Corporate Affairs Commission (CAC) first." },
  { key: "sector", ask: "Is it a tech or creative business?", why: "The debt funds are for tech and creative businesses only.", help: `${SECTORS.join(", ")}.` },
  { key: "trading", ask: "Is it already trading?", why: "The debt funds are for businesses that are already trading." },
  { key: "need", ask: "What do you need the money for?", options: [["boi", "To run or grow the business"], ["isdb", "To buy equipment"]] },
  { key: "amount", ask: "Do you need ₦10 million or more?", why: "The BOI–iDICE Debt Fund starts at ₦10 million. If you need equipment, the IsDB–iDICE Debt Fund may suit you.", when: (a) => a.need === "boi" },
];
const FUND: Record<string, [title: string, text: string, page: string]> = {
  boi: ["The BOI–iDICE Debt Fund looks right for you", "It is a loan of ₦10 million to ₦1 billion, at no more than 10% a year. You meet the basic requirements, and the bank makes the final decision.", "fund-boi-debt"],
  isdb: ["The IsDB–iDICE Debt Fund looks right for you", "It buys the equipment and sells it to you at an agreed price, with no interest. You meet the basic requirements, and the bank makes the final decision.", "fund-isdb-debt"],
};
export const DebtFundCheck = () => (
  <Check title="First, check you qualify" note="A few quick questions. Nothing is saved or sent." questions={DEBT}
    pass={(a) => {
      const [title, text, to] = FUND[a.need!];
      return { title, text, actions: <><ButtonLink kind="main" href={OUT.boiPortal} arrow="out">Start application</ButtonLink><ButtonLink kind="ghost" href={page(to)}>Read about this fund</ButtonLink></> };
    }}
    fail={{ title: "The debt funds are not the right fit yet", text: "Other support from us may suit you better now." }}
    next={[
      ["trading", <><ButtonLink kind="ink" href={page("fund-founders-lab")} arrow>See Founders Lab and its waitlist</ButtonLink>{ALL}</>],
      ["sector", <><ContactLink className="btn btn-ink" topic="question">Ask if your business counts</ContactLink>{ALL}</>],
      ["registered", <><ButtonLink kind="ink" href={OUT.cac} arrow="out">Register on the CAC website</ButtonLink>{ALL}</>],
      ["amount", <><ButtonLink kind="ink" href={page("fund-isdb-debt")} arrow>See the IsDB–iDICE Debt Fund</ButtonLink>{ALL}</>],
    ]} />
);

/* ---- Founders Lab */
const LAB: Question[] = [
  { key: "age", ask: "Are you aged 18 to 35?", why: "Founders Lab is for founders aged 18 to 35." },
  { key: "stage", ask: "Is your business still an idea, or being tested with customers?", why: "Founders Lab is for businesses at the idea or testing stage. If you already have a working product, look at Growth Lab." },
  { key: "nigeria", ask: "Will your business run in Nigeria?", why: "Your business needs to run in Nigeria." },
  { key: "commit", ask: "Can you commit to a 12-week programme?", why: "Founders need to take part in all 12 weeks." },
];
export const FoundersLabCheck = () => (
  <Check title="Check you qualify for the next round" note={FOUR} questions={LAB}
    pass={() => ({ title: "You look eligible", text: "Join the waitlist to hear when the next round opens. Places are limited, so meeting the rules does not guarantee one.", actions: <ButtonLink kind="main" href={OUT.foundersWaitlist} arrow="out">Join the waitlist</ButtonLink> })}
    fail={{ title: "Founders Lab is not the right fit now", text: ELSE }}
    next={[["stage", <><ButtonLink kind="ink" href={page("programme-growth-lab")} arrow>See Growth Lab</ButtonLink>{ALL}</>], ["age", ONLY_ALL], ["nigeria", ONLY_ALL], ["commit", ONLY_ALL]]} />
);

/* ---- Skills to Jobs */
const SKILLS: Question[] = [
  { key: "citizen", ask: "Are you a Nigerian citizen?", why: "Skills to Jobs is for Nigerian citizens." },
  { key: "age", ask: "Are you aged 15 to 35?", why: "Skills to Jobs is for people aged 15 to 35." },
  { key: "lives", ask: "Do you live in Nigeria?", why: "You need to live in Nigeria, because each form is for the zone you live in." },
  { key: "commit", ask: "Can you commit to finishing the training?", why: "Places are for people who can finish the training." },
];
export const SkillsCheck = () => (
  <Check title="Check you qualify" note={FOUR} questions={SKILLS}
    pass={() => ({ title: "You look eligible", text: "Choose your state next and we will open the right form. Your zone's training partner makes the final decision.", actions: <ButtonLink kind="main" href="#apply" arrow>Choose your state</ButtonLink> })}
    fail={{ title: "Skills to Jobs is not the right fit now", text: ELSE }}
    next={SKILLS.map((q) => [q.key, ONLY_ALL])} />
);
