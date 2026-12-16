import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { Crumbs, Page, PageHead } from "@/components/site/Page";
import { Directory } from "@/components/stories/Directory";
import { FounderCard } from "@/components/stories/FounderCard";
import { ButtonLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { getDirectory } from "@/lib/content";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Founder stories", description: "Nigerian tech and creative founders from our debt funds and Founders Lab: what support they got and what changed." };

export default async function Stories() {
  const everyone = await getDirectory();
  return (
    <Page>
      <div className="wrap">
        <Crumbs trail={[["Results", page("results")]]} here="Founder stories" />
        <PageHead title="Founders we have backed" lede="Founders from our debt funds and Founders Lab. Read what support they got, what they did with it, and what changed." />
      </div>
      <Section first>
        <Head size="h2" title="Five founders in their own words" />
        <Reveal as="ul" className="story-cards">{everyone.filter((f) => f.slug).map((f) => <FounderCard key={f.slug} f={f} show="amount" />)}</Reveal>
      </Section>
      <Section id="founders">
        <Head title="Find founders like you" lede="Narrow the list by the kind of business, the fund they used or where they are." />
        <Directory founders={everyone} />
        <p className="small quiet dir-note">We add more stories as founders agree to share them.</p>
        <div className="section-end"><span className="mc-dots" aria-hidden="true"><i /><i /><i /><i /><i /></span></div>
      </Section>
      <Closing title="Your business could be next." text="See what is open now and who each call is for. Applying is free.">
        <ButtonLink kind="main" href={page("opportunities")} arrow>See open calls</ButtonLink><ButtonLink kind="ghost" href={page("how-to-apply")}>How to apply</ButtonLink>
      </Closing>
    </Page>
  );
}
