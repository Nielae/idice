"use client";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { isHere } from "@/lib/routes";
import { cx } from "@/lib/style";
import { Arrow, Icon } from "./Icon";

/** Every link goes through here: pages of this site change without a reload (so fullscreen and settings carry on), the rest load
 *  normally. A link to a part of the page you are on is left to the browser, which scrolls there and tells any tabs to open it. */
export function Link({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  const path = usePathname(), part = href.startsWith("#") || href.startsWith(`${path}#`);
  return isHere(href) && !part && !rest.download ? <NextLink href={href} {...rest} /> : <a href={href} {...rest} />;
}
export function ButtonLink({ href, kind, arrow, small, children, className, ...rest }: ComponentProps<"a"> & { href: string; kind: "main" | "ink" | "ghost"; arrow?: boolean | "out"; small?: boolean }) {
  return (
    <Link href={href} className={cx("btn", `btn-${kind}`, small && "btn-sm", className)} {...rest}>
      {children}{arrow ? <> {arrow === "out" ? <Icon name="export" size={20} /> : <Arrow />}</> : null}
    </Link>
  );
}
export function TextLink({ href, children, icon, className, out, download }: { href: string; children: ReactNode; icon?: string; className?: string; out?: boolean; download?: boolean }) {
  return (
    <Link className={cx("textlink", className)} href={href} download={download}>
      {icon && <Icon name={icon} size={24} className="lead-ic" />}
      <span><span className="tl">{children}</span></span>{out ? <Icon name="export" size={20} /> : <Arrow />}
    </Link>
  );
}
