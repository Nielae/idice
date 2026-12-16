import { cx, vars } from "@/lib/style";

/** An icon from the stylesheet's set (assets/icons). Decorative: the words beside it carry the meaning. */
export function Icon({ name, size, className }: { name: string; size?: number; className?: string }) {
  return <span className={cx("ic", `ic-${name}`, className)} style={size ? vars({ "--s": `${size}px` }) : undefined} aria-hidden="true" />;
}
/** The arrow on buttons and links. On hover a second one follows the first through. */
export function Arrow({ size = 20 }: { size?: number }) {
  return <span className="arrow" aria-hidden="true"><Icon name="arrow-right" size={size} /><Icon name="arrow-right" size={size} /></span>;
}
/** Line drawings used once or twice (menus, panels), drawn in the text colour. */
export function Line({ d, width = 1.5 }: { d: string | string[]; width?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {[d].flat().map((p) => <path key={p} d={p} />)}
    </svg>
  );
}
export function PausePlay() {
  return (
    <>
      <svg className="pp-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" /></svg>
      <svg className="pp-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.3-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7z" /></svg>
    </>
  );
}
