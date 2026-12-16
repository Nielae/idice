import type { ReactNode } from "react";
import { Headline } from "@/components/ui/Headline";
import { ButtonLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { page } from "@/lib/routes";

type Shapes = "a" | "b" | "c";
/** The dark band that ends a page: one headline, one line, one orange action. The footer draws its stars. */
export function Closing({ title, text, shapes = "a", children }: { title: string; text: string; shapes?: Shapes; children: ReactNode }) {
  return (
    <Reveal as="section" className={`close shapes shapes-${shapes}`}>
      <canvas className="close-stars" aria-hidden="true" />
      <div className="wrap"><Headline as="h2" text={title} /><p>{text}</p><div className="hero-actions">{children}</div></div>
    </Reveal>
  );
}
/** The closing band of every news page. */
export function SeeOpenNow({ shapes }: { shapes?: Shapes }) {
  return (
    <Closing shapes={shapes} title="See what is open now." text="Two funds and one training programme are taking applications. Applying is free.">
      <ButtonLink kind="main" href={page("opportunities")} arrow>See open calls</ButtonLink>
    </Closing>
  );
}
