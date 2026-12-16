/** The content layer. Pages ask these functions for content and never open the files themselves, so when the CMS is chosen only the
 *  insides of this file change: each function fetches from the CMS and returns the same shape. They are async for that reason. */
import newsFile from "@/content/news.json";
import foundersFile from "@/content/founders.json";
import { page } from "./routes";


export type StoryType = { key: string; tab: string; label: string; intro: string; hue: string };
export type Block = { p: string } | { h: string } | { ul: string[] } | { q: string; by: string };
export type Story = {
  id: string; type: string; date: string; title: string; short?: string; excerpt: string; img?: string; alt?: string; focus?: string; featured?: boolean;
  figures: { value: string; label: string }[]; body: Block[]; related?: { label: string; page: string }; source: { label: string; url: string };
};
export type Founder = {
  name: string; business: string; place: string; sector: string; quote: string; photo: string; focus: string; fund: string; year: string;
  value: string; backing: string; growth: number[];
  slug: string; line: string; state: string; fundKey: FundKey; kind: string; amount: string; amountLong: string; story: { title: string; text: string[] }[];
};
export type FundKey = "boi" | "isdb" | "lab";
/** A founder in the directory. Only those with a slug have a story page, and only they have a photo. */
export type DirectoryFounder = { name: string; business: string; sector: string; group: "tech" | "creative"; state: string; fund: string; fundKey: FundKey; amount: string; year: number; slug?: string; photo?: string; focus?: string; hue?: number };

const stories = newsFile.stories as Story[];   // newest first
export const getStoryTypes = async (): Promise<StoryType[]> => newsFile.types;
export const getStories = async (): Promise<Story[]> => stories;
export const getStory = async (id: string) => stories.find((s) => s.id === id);
/** Three others: the same type first, then the newest of the rest. */
export async function getMoreStories(s: Story) {
  const others = stories.filter((o) => o.id !== s.id);
  return [...others.filter((o) => o.type === s.type), ...others.filter((o) => o.type !== s.type)].slice(0, 3);
}
/** Home: the featured story (or the newest) and the three newest others. */
export async function getHomeNews() {
  const top = stories.find((s) => s.featured) ?? stories[0];
  return { top, rest: stories.filter((s) => s !== top).slice(0, 3) };
}
type FoundersFile = { listed: number; quarters: string[]; loanAt: number; founders: Founder[]; directory: DirectoryFounder[] };
const founders = foundersFile as FoundersFile;
export const getFounders = async () => founders;
/** Everyone in the directory, the featured founders first. */
export const getDirectory = async () => founders.directory;
export const relatedHref = (s: Story) => (s.related ? page(s.related.page) : "");
