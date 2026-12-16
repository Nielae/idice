import { page } from "@/lib/routes";

/** Every fund and programme, once. Opportunities, Programmes and the partner page all read from here, so a status or a date is
 *  changed in one place. */
export type Tone = "open" | "upcoming" | "closed";
export type Fact = [label: string, value: string, figure?: boolean];
export type Programme = { href?: string; icon: string; name: string; sum: string; tone: Tone; status: string; facts: Fact[] };

export const PROGRAMMES = {
  skills: { href: page("programme-skills-to-jobs"), icon: "monitor", name: "Skills to Jobs", sum: "Free digital, creative and workplace training, with help finding work.", tone: "open", status: "Open", facts: [["For", "Young people aged 15 to 35"], ["Cost", "Free", true]] },
  boi: { href: page("fund-boi-debt"), icon: "coins", name: "BOI–iDICE Debt Fund", sum: "Affordable loans for businesses ready to grow.", tone: "open", status: "Open", facts: [["For", "Registered tech and creative businesses"], ["Amount", "₦10M – ₦1B", true]] },
  isdb: { href: page("fund-isdb-debt"), icon: "coins", name: "IsDB–iDICE Debt Fund", sum: "Non-interest finance for equipment and other assets.", tone: "open", status: "Open", facts: [["For", "Registered tech and creative businesses"], ["Cost", "Agreed markup, no interest", true]] },
  foundersLab: { href: page("fund-founders-lab"), icon: "cap", name: "Startup Bridge: Founders Lab", sum: "Training, mentoring and grants for idea-stage founders.", tone: "closed", status: "Closed", facts: [["For", "Founders aged 18 to 35"], ["Next round", "To be announced", true]] },
  growthLab: { href: page("programme-growth-lab"), icon: "trend", name: "Startup Bridge: Growth Lab", sum: "A 12-week accelerator with equity funding for startups that have a working product.", tone: "upcoming", status: "Upcoming", facts: [["For", "Startups with a working product"], ["Dates", "To be announced", true]] },
  iceCentres: { href: page("programme-ice-centres"), icon: "cpu", name: "ICE Centres", sum: "Innovation centres being set up in universities and polytechnics.", tone: "upcoming", status: "Being set up", facts: [["For", "Students, universities and polytechnics"], ["Centres planned", "66", true]] },
  hackathons: { href: page("programme-hackathons"), icon: "brush", name: "Hackathons and Creathons", sum: "Challenge events for tech and creative talent, with mentoring for the winners.", tone: "upcoming", status: "Upcoming", facts: [["For", "Developers, designers and creatives"], ["Dates", "To be announced", true]] },
  hubs: { href: page("programme-support-for-hubs"), icon: "people", name: "Support for hubs", sum: "Training and one-to-one support for hubs, accelerators and incubators.", tone: "upcoming", status: "Call to come", facts: [["For", "Hubs and accelerators"], ["Places", "At least 40", true]] },
  diceFunds: { href: page("programme-dice-funds"), icon: "money", name: "DICE Funds", sum: "Equity investment in startups, made through professional fund managers.", tone: "upcoming", status: "Setting up", facts: [["For", "Fund managers and investors"], ["Fund of Funds", "US$170.6M", true]] },
  policy: { icon: "document-text", name: "Policy and regulation", sum: "Putting the Nigeria Startup Act into practice, and reviewing investment and intellectual property rules.", tone: "closed", status: "No public call", facts: [["For", "Government agencies and regulators"], ["Applications", "None", true]] },
  standards: { icon: "shield-tick", name: "Skills standards", sum: "A national framework for ICT qualifications, and updated science and technology courses.", tone: "closed", status: "No public call", facts: [["For", "Universities and training bodies"], ["Applications", "None", true]] },
} satisfies Record<string, Programme>;
const P = PROGRAMMES;

/** The three areas of work, with their budgets. */
export type AreaInfo = { id: string; name: string; icon: string; hue: number; budget: string; text: string; detail: string; programmes: Programme[] };
export const AREAS: AreaInfo[] = [
  { id: "skills", name: "Enterprise and Skills", icon: "monitor", hue: 4, budget: "US$155.0M", text: "Training, innovation centres and early support that build talent and new businesses.", detail: "For young people aged 15 to 35, the institutions that teach them, and the hubs that support new founders.", programmes: [P.skills, P.foundersLab, P.growthLab, P.iceCentres, P.hackathons, P.hubs] },
  { id: "finance", name: "Access to Finance", icon: "coins", hue: 6, budget: "US$442.7M", text: "Loans, grants and equity for tech and creative businesses at every stage.", detail: "Debt for businesses that are trading, grants for early founders, and equity through fund managers. Most of the money is here.", programmes: [P.boi, P.isdb, P.diceFunds] },
  { id: "environment", name: "Enabling Environment", icon: "shield-tick", hue: 5, budget: "US$13.7M", text: "The laws, policies and standards that let those businesses start and grow.", detail: "Work with government agencies and regulators. There is nothing to apply for, but its results affect every business.", programmes: [P.policy, P.standards] },
];
