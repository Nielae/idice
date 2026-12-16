import type { Metadata } from "next";
import { ContactTextLink } from "@/components/site/ContactWindow";
import { Block, DetailPage } from "@/components/site/DetailPage";
import { Ledger } from "@/components/ui/Ledger";
import { Checks } from "@/components/ui/Lists";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

export const metadata: Metadata = { title: "DICE Funds", description: "Equity investment for Nigerian tech and creative startups, made through professional fund managers." };

export default function DiceFunds() {
  return (
    <DetailPage trail={[["Programmes", page("programmes")], ["Access to Finance", page("programmes#finance")]]} title="DICE Funds" tone="upcoming" status="Setting up" lede="Equity investment for tech and creative startups, made through professional fund managers. We invest in the funds, and the funds invest in businesses."
      facts={[{ k: "Fund of Funds", v: "US$170.6M", note: "Minimum size. Managed by Kuramo Capital" }, { k: "Creative Fund", v: "US$39.4M", note: "Minimum size. Manager being appointed" }, { k: "Type", v: "Equity", note: "A share of the company, nothing to repay" }, { k: "Open to founders", v: "Not yet", note: "Partner funds to be listed" }]}
      action={{ href: page("opportunities"), label: "See open funding", kind: "ink" }} bar={["Setting up", "Debt funds are open"]}
      panel={{ title: "Not open to founders yet", text: "Partner funds will be listed here when they start investing. Two debt funds are open now.", after: <ContactTextLink topic="partner">Ask about investing</ContactTextLink> }}>
      <Block><Notice reveal level={2} title="Founders do not apply to us for equity"><p>We put money into investment funds, and those funds choose the businesses they back. When the funds start investing, we will list them here with how to approach each one.</p></Notice></Block>
      <Block title="How it works">
        <Reveal className="prose">
          <p>Equity means an investor puts money into your company in return for a share of it. There is nothing to repay.</p>
          <p>The Fund of Funds invests in venture capital funds that back Nigerian tech and creative startups. Kuramo Capital manages it. The Creative Fund will invest directly in creative businesses, from their first funding round to early growth.</p>
          <p>The Federal Government invests alongside private investors and takes losses first, up to an agreed share. That lowers the risk for the private investors who join.</p>
        </Reveal>
      </Block>
      <Block title="Who it is for">
        <Checks items={[<><b>Startups.</b> You will approach a partner fund once the funds are investing. Until then, the two debt funds are open.</>, <><b>Fund managers.</b> Calls for managers are published as procurement notices by the Bank of Industry.</>, <><b>Investors.</b> Private investors can invest alongside the Government. Write to us to start that conversation.</>]} />
      </Block>
      <Block title="Progress so far">
        <Ledger still rows={[
          { kind: "Result", figure: "1 July 2026", what: "Kuramo Capital was appointed to manage the Fund of Funds.", source: "Source: Daily Trust, July 2026" },
          { kind: "Result", figure: "27 April 2026", what: "The terms for the Creative Fund's manager were published.", source: "Source: Bank of Industry notice, April 2026" },
          { kind: "Target", figure: "US$170.6M", what: "minimum size of the Fund of Funds: half from the Federal Government, half from private investors.", source: "Source: Daily Trust, July 2026" },
        ]} />
      </Block>
    </DetailPage>
  );
}
