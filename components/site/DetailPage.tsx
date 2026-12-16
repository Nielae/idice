import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Link";
import { Facts, type KeyFact } from "@/components/ui/Lists";
import type { Tone } from "@/content/programmes";
import { ApplyBar } from "./ApplyBar";
import { ContactBox } from "./ContactBox";
import { Crumbs, Page, PageHead } from "./Page";

type Action = { href: string; label: string; kind?: "main" | "ink"; out?: boolean };
/** A fund or programme page: what it is, key facts, the sections, and a panel with the next step that stays beside them. On a phone
 *  the same step sits in a bar at the bottom of the screen. */
export function DetailPage({ trail, title, tone, status, lede, facts, action, panel, bar, children, contact = true, debt }: {
  trail: [string, string][]; title: string; tone: Tone; status: string; lede: string; facts: KeyFact[]; action: Action;
  panel: { title: string; text: string; label?: string; after?: ReactNode }; bar: [bold: string, quiet: string]; children: ReactNode; contact?: boolean; debt?: boolean;
}) {
  const kind = action.kind ?? "main";
  return (
    <Page>
      <div className="wrap">
        <Crumbs trail={trail} here={title} />
        <PageHead title={title} lede={lede} status={<span className={`status ${tone}`}>{status}</span>} />
        <div className="fund-layout">
          <div><Facts items={facts} />{children}{contact && <Block last><ContactBox debt={debt} /></Block>}</div>
          <aside className="apply-panel seq-late" aria-label={panel.label ?? "What to do next"}>
            <h2 className="h3">{panel.title}</h2><p>{panel.text}</p><ButtonLink kind={kind} href={action.href} arrow={action.out ? "out" : true}>{action.label}</ButtonLink>{panel.after}
          </aside>
        </div>
      </div>
      <ApplyBar><span className="small"><b>{bar[0]}</b><br /><span className="quiet">{bar[1]}</span></span><ButtonLink kind={kind} href={action.href}>{action.label}</ButtonLink></ApplyBar>
    </Page>
  );
}
export function Block({ title, id, last, children }: { title?: string; id?: string; last?: boolean; children: ReactNode }) {
  return <section className="block" id={id} style={last ? { paddingBottom: "var(--section)" } : undefined}>{title && <h2 className="h2">{title}</h2>}{children}</section>;
}
