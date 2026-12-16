const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2026-12-04" as "4 Dec 2026", or "4 December 2026". Written out by hand so every server and browser agrees. */
export function day(iso: string, long = false) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${long ? MONTHS[m - 1] : MONTHS[m - 1].slice(0, 3)} ${y}`;
}
