/** Page addresses. page("partners#invest") or page("news?t=launch") takes a page's short name with an optional #part or ?query.
 *  An unknown name stops the build, so a dead link cannot ship. */
const PAGES: Record<string, string> = {
  index: "/", about: "/about", contact: "/contact", "how-to-apply": "/how-to-apply", media: "/media", news: "/news", opportunities: "/opportunities",
  partners: "/partners", programmes: "/programmes", resources: "/resources", results: "/results", stories: "/stories",
  "fund-boi-debt": "/opportunities/boi-debt-fund", "fund-isdb-debt": "/opportunities/isdb-debt-fund", "fund-founders-lab": "/opportunities/founders-lab",
  "programme-skills-to-jobs": "/programmes/skills-to-jobs", "programme-growth-lab": "/programmes/growth-lab", "programme-ice-centres": "/programmes/ice-centres",
  "programme-hackathons": "/programmes/hackathons", "programme-support-for-hubs": "/programmes/support-for-hubs", "programme-dice-funds": "/programmes/dice-funds",
};
export function page(name: string): string {
  const [, slug, rest] = /^([^#?]*)(.*)$/.exec(name.replace(".html", ""))!;
  if (!(slug in PAGES)) throw new Error(`No page called "${slug}" in lib/routes.ts`);
  return PAGES[slug] + rest;
}
export const story = (id: string) => `/news/${id}`;
export const founder = (slug: string) => `/stories/${slug}`;
export const isHere = (href: string) => href.startsWith("/") || href.startsWith("#");

/** The main menu item a page belongs to. */
const SECTIONS: [start: string, item: string][] = [["/about", "About"], ["/opportunities", "Opportunities"], ["/how-to-apply", "Opportunities"], ["/programmes", "Programmes"],
  ["/results", "Results"], ["/stories", "Results"], ["/news", "News"], ["/media", "News"], ["/resources", "Resources"]];
export const sectionOf = (path: string) => SECTIONS.find(([s]) => path === s || path.startsWith(`${s}/`))?.[1];

/** Outside addresses. The forms and portals where people apply. */
export const OUT = {
  boiPortal: "https://idice.boi.ng/",
  complaints: "https://grm.idice.ng",
  cac: "https://www.cac.gov.ng/",
  foundersWaitlist: "https://docs.google.com/forms/d/e/1FAIpQLSfpWngXVeM_wedFt7hjfBGzTZcmSFRpBsE-l51vruBVkHzk4g/viewform",
  foundersLab: "https://idicestartupbridge.ng/founders-lab/",
  growthLab: "https://idicestartupbridge.ng/growth-lab/",
  bridgeNews: "https://idicestartupbridge.ng/stay-in-the-loop/",
  appraisal: "https://www.afdb.org/sites/default/files/documents/projects-and-operations/nigeria_-_investment_in_digital_and_creative_enterprises_i-dice_programme_-_program_appraisal_report.pdf",
  creativeFundTerms: "https://www.boi.ng/wp-content/uploads/2026/05/Terms-of-Reference_Creative-Fund-Manager.pdf",
  hubsTerms: "https://www.boi.ng/wp-content/uploads/2026/07/ToR-ESOs-Capacity-Development-for-Startups-Services-Delivery.pdf",
} as const;
