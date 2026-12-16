import type { Metadata } from "next";
import { Closing } from "@/components/site/Closing";
import { Page, PageHead } from "@/components/site/Page";
import { ButtonLink } from "@/components/ui/Link";
import { LinkCards } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Head, Section } from "@/components/ui/Section";
import { OUT, page } from "@/lib/routes";

export const metadata: Metadata = { title: "Resources", description: "Programme documents, notices and guides for iDICE, with where each one is published." };

export default function Resources() {
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="Resources" lede="Documents about the programme, and guides for applying. Each link opens the document where it is officially published." /></div>
      <Section first>
        <Head title="Programme documents" />
        <LinkCards look="doc" cards={[
          { href: OUT.appraisal, icon: "document-text", name: "iDICE Program Appraisal Report", text: "African Development Bank, 2021. Sets out the components, budgets and targets.", kind: "Appraisal report, PDF" },
          { href: OUT.creativeFundTerms, icon: "brush", name: "Terms of reference: Creative Fund manager", text: "Bank of Industry, 27 April 2026", kind: "Notice, PDF" },
          { href: OUT.hubsTerms, icon: "cap", name: "Terms of reference: training provider for hubs and accelerators", text: "Bank of Industry, 15 July 2026", kind: "Notice, PDF" },
        ]} />
      </Section>
      <Section>
        <Head title="Guides for applicants" />
        <LinkCards look="guide" cards={[
          { href: page("how-to-apply"), icon: "money", name: "How to apply for a debt fund", text: "Check you qualify, the steps and timings, and the documents you need." },
          { href: page("programme-skills-to-jobs"), icon: "cap", name: "Skills to Jobs: who it is for and how to apply", text: "Check you qualify, what to have ready, and the form for your state." },
        ]} />
      </Section>
      <Section className="wash shapes shapes-a">
        <Notice title="More documents are to come"><p>Annual reports, newsletters, toolkits and financial disclosures will be listed here as we publish them. Each will show its date and version.</p></Notice>
      </Section>
      <Closing shapes="b" title="Looking for the numbers?" text="Results and targets are on one page, each with its source."><ButtonLink kind="main" href={page("results#skills")} arrow>See results</ButtonLink></Closing>
    </Page>
  );
}
