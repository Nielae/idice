import type { CSSProperties } from "react";

/** CSS variables in a style prop, typed: vars({ "--n": 2 }) */
export const vars = (v: Record<`--${string}`, string | number>, rest?: CSSProperties) => ({ ...v, ...rest }) as CSSProperties;
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");
