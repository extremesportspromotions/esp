const whenFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" });
const dayFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", dateStyle: "medium" });

/** "8 Dec 2026, 23:51" in UK time. */
export const ukWhen = (d: Date) => whenFmt.format(d);
export const ukDay = (d: Date) => dayFmt.format(d);

/** "5 minutes ago", "3 hours ago", "2 days ago". */
export function ago(d: Date, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - d.getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export const pounds = (pence: number | null) => (pence == null ? "" : `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`);
