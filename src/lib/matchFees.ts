/**
 * Match fee prices in pence. The server charges from this list, never from the browser.
 * The match fee is £19.99 per person (Matthew, 16 Dec 2026). `pence` is the price for one person.
 */

export const MATCH_FEE_PER_PERSON_PENCE = 1999;

/** Groups larger than this are quoted on request and never charged online. */
export const GROUP_MAX_PEOPLE = 5;
/** Largest group size the enquiry form accepts at all (6 to 50 are quoted on request). */
export const GROUP_SIZE_LIMIT = 50;

export type CorporateBand = "corporate-teams" | "corporate-company";

export const MATCH_FEE_PRICES: Record<string, { name: string; pence: number; group?: boolean }> = {
  "experience-day": { name: "Experience day, one person, one day", pence: MATCH_FEE_PER_PERSON_PENCE },
  "become-qualified": { name: "Training, one person, one course", pence: MATCH_FEE_PER_PERSON_PENCE },
  "corporate-teams": { name: "Group booking, £19.99 per person", pence: MATCH_FEE_PER_PERSON_PENCE, group: true },
  "corporate-company": {
    name: "Group booking, £19.99 per person, with one named contact and an invoice for your accounts",
    pence: MATCH_FEE_PER_PERSON_PENCE,
    group: true,
  },
};

export type MatchFeeCharge =
  | { ok: true; feeKey: string; name: string; unitPence: number; quantity: number; totalPence: number }
  | { ok: false; reason: "unknown-fee" | "people-required" | "quoted" };

/** Whole number from the browser's group size: a JSON number, or a short string of digits only. */
function wholeNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isInteger(value) ? value : null;
  if (typeof value === "string" && /^\s*\d{1,3}\s*$/.test(value)) return Number.parseInt(value, 10);
  return null;
}

/**
 * Works out what to charge, from the server's own price list only.
 * - One-person fees (experience day, training): always 1 x £19.99. Any count sent is ignored.
 * - Group fees: the group size must be a whole number. 1 to 5 people: people x £19.99.
 *   6 to 50: quoted on request, no charge. Missing, not whole or out of range: refused, never guessed.
 * The browser never sends a price or a total; only the fee key and, for groups, the number of people.
 */
export function matchFeeCharge(feeKey: string, people?: unknown): MatchFeeCharge {
  const fee = Object.prototype.hasOwnProperty.call(MATCH_FEE_PRICES, feeKey) ? MATCH_FEE_PRICES[feeKey] : undefined;
  if (!fee) return { ok: false, reason: "unknown-fee" };
  let quantity = 1;
  if (fee.group) {
    const n = wholeNumber(people);
    if (n === null || n < 1 || n > GROUP_SIZE_LIMIT) return { ok: false, reason: "people-required" };
    if (n > GROUP_MAX_PEOPLE) return { ok: false, reason: "quoted" };
    quantity = n;
  }
  return { ok: true, feeKey, name: fee.name, unitPence: fee.pence, quantity, totalPence: fee.pence * quantity };
}

/** "£59.97" from 5997 pence. */
export function poundsFromPence(pence: number): string {
  return "£" + (pence / 100).toFixed(2);
}
