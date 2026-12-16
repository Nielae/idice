import type { Metadata } from "next";
import { Newsroom } from "@/components/news/Newsroom";
import { SeeOpenNow } from "@/components/site/Closing";
import { ContactBox } from "@/components/site/ContactBox";
import { Page, PageHead } from "@/components/site/Page";
import { TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { getStories, getStoryTypes } from "@/lib/content";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "News", description: "Updates from the iDICE programme, each with its source, and how the press can reach the team." };

export default async function News() {
  const [stories, types] = await Promise.all([getStories(), getStoryTypes()]);
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="News" lede="What is new in the programme. Every story links to its source." /></div>
      <Section first><Newsroom stories={stories} types={types} /></Section>
      <Section inner="wrap two">
        <div>
          <Head title="For the press" />
          <Reveal className="prose">
            <p>For interviews, facts and figures, write to us. Say which outlet you work for and your deadline.</p>
            <p>Logos, a short description of the programme and photos are in the press kit.</p>
          </Reveal>
          <p className="funds-foot"><TextLink href={page("media")}>Press kit and media</TextLink></p>
          <p className="funds-foot"><TextLink href={page("results#skills")}>Results and targets, with sources</TextLink></p>
        </div>
        <ContactBox />
      </Section>
      <SeeOpenNow shapes="b" />
    </Page>
  );
}
