import type { ReactNode } from "react";
import { cx } from "@/lib/style";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

/** A boxed message. "reveal" eases it in on scroll; leave it out inside tabs and the eligibility checks. */
export function Notice({ title, tone, icon, level = 3, reveal, children }: { title: string; tone?: "good" | "warn"; icon?: string; level?: 2 | 3; reveal?: boolean; children: ReactNode }) {
  const H = `h${level}` as "h2" | "h3", name = cx("notice", tone);
  const inside = <><Icon name={icon ?? (tone ? "shield-tick" : "info-circle")} size={28} /><div><H className="h3">{title}</H>{children}</div></>;
  return reveal ? <Reveal className={name}>{inside}</Reveal> : <div className={name}>{inside}</div>;
}
