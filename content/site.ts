import { OUT, page } from "@/lib/routes";

export const SITE = { name: "iDICE", url: "https://idice-prototype.vercel.app" };
export const CONTACT = { email: "idiceprogramme@boi.ng", debtEmail: "customercare@boi.ng", phone: "0700 225 5264", tel: "tel:07002255264", grm: "grm.idice.ng" };
export const OFFICIAL = ["idice.ng", "idice.boi.ng", "idicestartupbridge.ng", "grm.idice.ng"];
export const officialSites = `${OFFICIAL.slice(0, -1).join(", ")} and ${OFFICIAL.at(-1)}`;

export const CONTACT_PAGE = page("contact");
/** The kinds of business the debt funds are for. */
export const SECTORS = ["FinTech", "HealthTech", "EdTech", "AgriTech", "ClimateTech", "AI and data", "E-commerce", "Software and digital services", "Film and television", "Music", "Animation and visual effects", "Gaming", "Fashion and beauty", "Digital content", "Publishing", "Photography and cinematography", "Performing arts", "Visual arts"];

export const NAV = [["About", page("about")], ["Opportunities", page("opportunities")], ["Programmes", page("programmes")], ["Results", page("results")], ["News", page("news")], ["Resources", page("resources")]] as const;
export const UTIL = [["For partners", page("partners")], ["Media", page("media")], ["Contact", page("contact")]] as const;
export const COMPLAINT = ["Make a complaint", OUT.complaints] as const;

export const FOOTER = [
  { title: "Programmes", links: [["Enterprise and Skills", page("programmes#skills")], ["Access to Finance", page("programmes#finance")], ["Enabling Environment", page("programmes#environment")], ["All opportunities", page("opportunities")]] },
  { title: "Open now", links: [["BOI–iDICE Debt Fund", page("fund-boi-debt")], ["IsDB–iDICE Debt Fund", page("fund-isdb-debt")], ["Skills to Jobs", page("programme-skills-to-jobs")], ["How to apply for a fund", page("how-to-apply")]] },
  { title: "The programme", links: [["About iDICE", page("about")], ["Results", page("results")], ["Founder stories", page("stories")], ["Media and press kit", page("media")], ["For partners", page("partners")], ["Contact", page("contact")]] },
];

/** The contact window's topics, and the team each one goes to. */
export const TOPICS = [
  { key: "question", label: "A question", to: CONTACT.email },
  { key: "debt", label: "A debt fund application", to: CONTACT.debtEmail },
  { key: "partner", label: "Partnership or investment", to: CONTACT.email },
  { key: "press", label: "Press", to: CONTACT.email },
  { key: "fraud", label: "Fraud or a request for money", to: "whistleblowing@afdb.org" },
] as const;
export type TopicKey = (typeof TOPICS)[number]["key"];
