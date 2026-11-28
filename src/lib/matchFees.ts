/** Match fee prices in pence. The server charges from this list, never from the browser. */

const PRIVATE_MATCH_FEE_PRICES: Record<string, { name: string; pence: number }> = {
  "experience-day": { name: "Experience day (one person, one day)", pence: 1900 },
  "become-qualified": { name: "Become qualified (one person, one club, full course)", pence: 4900 },
  "group-experience-day": { name: "Group experience day (a private group of up to 5, one taster day)", pence: 4900 },
  "group-qualification": { name: "Group qualification (a private group of up to 5, become qualified)", pence: 9900 },
};

/** Corporate and Teams rate: £99 per group of up to 5, per day, for both teams and companies. Stored for 1 to 10 groups (one-day amounts). */
export const CORPORATE_TEAMS_PENCE = 9900;
export const MAX_CORPORATE_GROUPS = 10;

export type CorporateBand = "corporate-teams" | "corporate-company";

export function groupsForPeople(people: number): number {
  if (!Number.isFinite(people) || people < 1) return 0;
  return Math.ceil(people / 5);
}

export function corporateFeeKey(band: CorporateBand, groups: number): string {
  return `${band}-${groups}`;
}

/** Day packages on the Corporate and Teams page and team booking form run from 1 to 5 days. */
export const MAX_CORPORATE_DAYS = 5;

export function parseCorporateDays(value: unknown): number {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value.trim()) : Number(value);
  if (!Number.isInteger(n) || n < 1 || n > MAX_CORPORATE_DAYS) return 0;
  return n;
}

/** ESP match fee in pence: £99 per group of up to 5, per day. Returns 0 if the size or days are out of range. */
export function corporateFeePence(people: number, days: number): number {
  const groups = groupsForPeople(people);
  if (groups < 1 || groups > MAX_CORPORATE_GROUPS) return 0;
  const dayCount = parseCorporateDays(days);
  if (!dayCount) return 0;
  return CORPORATE_TEAMS_PENCE * groups * dayCount;
}

/** Short sum shown on the form, e.g. "2 groups x 3 days = £594". */
export function corporateFeeSumLine(people: number, days: number): string {
  const groups = groupsForPeople(people);
  const pence = corporateFeePence(people, days);
  if (!pence) return "";
  const g = groups === 1 ? "1 group" : `${groups} groups`;
  const d = days === 1 ? "1 day" : `${days} days`;
  return `${g} x ${d} = £${pence / 100}`;
}

function corporatePrices(): Record<string, { name: string; pence: number }> {
  const out: Record<string, { name: string; pence: number }> = {};
  for (let groups = 1; groups <= MAX_CORPORATE_GROUPS; groups++) {
    const pence = CORPORATE_TEAMS_PENCE * groups;
    const teamLabel =
      groups === 1
        ? "Teams, clubs and groups (£99 per group of up to 5, per day)"
        : `Teams, clubs and groups (£${pence / 100} for ${groups} groups of up to 5, per day)`;
    const companyLabel =
      groups === 1
        ? "Companies (£99 per group of up to 5, per day, with one named contact and an invoice for your accounts)"
        : `Companies (£${pence / 100} for ${groups} groups of up to 5, per day, with one named contact and an invoice for your accounts)`;
    out[corporateFeeKey("corporate-teams", groups)] = { name: teamLabel, pence };
    out[corporateFeeKey("corporate-company", groups)] = { name: companyLabel, pence };
  }
  return out;
}

export const MATCH_FEE_PRICES: Record<string, { name: string; pence: number }> = {
  ...PRIVATE_MATCH_FEE_PRICES,
  ...corporatePrices(),
};
