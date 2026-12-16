import type { ReactNode } from "react";
import { cx } from "@/lib/style";
import { Reveal } from "./Reveal";

export function Section({ id, wash, first, children, inner = "wrap", className, before }: { id?: string; wash?: boolean; first?: boolean; children: ReactNode; inner?: string; className?: string; before?: ReactNode }) {
  return (
    <section className={cx("section", wash && "wash", className)} id={id} style={first ? { paddingTop: 0 } : undefined}>
      {before}<div className={inner}>{children}</div>
    </section>
  );
}
/** A section's heading, its introduction, and (on Home) a small label at its right. */
export function Head({ title, size = "h1", lede, chip, children }: { title: string; size?: "h1" | "h2"; lede?: ReactNode; chip?: string; children?: ReactNode }) {
  return (
    <Reveal className={cx("head", chip && "mc-earmark")}>
      {chip && <span className="earmark-chip">{chip}</span>}
      <h2 className={size}>{title}</h2>
      {lede && <p className="lede measure">{lede}</p>}
      {children}
    </Reveal>
  );
}
