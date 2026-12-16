import type { Metadata } from "next";
import { Page, PageHead } from "@/components/site/Page";
import { ButtonLink } from "@/components/ui/Link";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", description: "This page does not exist or has moved." };
export default function NotFound() {
  return (
    <Page>
      <div className="wrap"><PageHead roomy title="We can't find that page" lede="It may have moved, or the address may have a mistake in it." /></div>
      <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
        <div className="hero-actions" style={{ marginTop: 0 }}><ButtonLink kind="ink" href={page("news")} arrow>See all news</ButtonLink><ButtonLink kind="ghost" href="/">Go to the homepage</ButtonLink></div>
      </div>
    </Page>
  );
}
