"use client";
import type { ComponentProps } from "react";
import { useSettings } from "@/lib/settings";

/** An image with a second version for the dark theme, whether the visitor chose it here or on their device. */
export function ThemeImage({ dark, picture, ...img }: ComponentProps<"img"> & { dark: string; picture?: string }) {
  const { theme } = useSettings();
  return <picture className={picture}><source srcSet={dark} media={theme === "dark" ? "all" : theme === "device" ? "(prefers-color-scheme: dark)" : "not all"} /><img {...img} /></picture>;
}
