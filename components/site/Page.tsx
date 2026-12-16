import { Fragment, type ReactNode } from "react";
import { Headline, wordCount } from "@/components/ui/Headline";
import { Link } from "@/components/ui/Link";
import { cx } from "@/lib/style";
import { FloatingButtons } from "./Menus";

/** Wraps every page. Pass "contents" to add the "On this page" button. */
export function Page({ children, contents }: { children: ReactNode; contents?: [id: string, label: string][] }) {
  return <><main id="main">{children}</main><FloatingButtons contents={contents} /></>;
}
export function Crumbs({ trail, here }: { trail: [label: string, href: string][]; here: string }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {trail.map(([t, h]) => <Fragment key={t}><Link href={h}>{t}</Link><span aria-hidden="true">/</span></Fragment>)}
      <span aria-current="page">{here}</span>
    </nav>
  );
}
/** status: the small label above the title. roomy: more space above, for pages without a breadcrumb. */
export function PageHead({ title, lede, children, className, roomy, status }: { title: string; lede: string; status?: ReactNode; children?: ReactNode; className?: string; roomy?: boolean }) {
  return (
    <div className={cx("page-head seq", className)} style={{ ...wordCount(title), ...(roomy && { paddingTop: "clamp(32px, 5vw, 64px)" }) }}>
      {status}<Headline text={title} /><p className="lede">{lede}</p>{children}
    </div>
  );
}
