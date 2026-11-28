/** Match fee prices in pence. The server charges from this list, never from the browser. */

const PRIVATE_MATCH_FEE_PRICES: Record<string, { name: string; pence: number }> = {
  "experience-day": { name: "Experience day (one person, one day)", pence: 1900 },
  "become-qualified": { name: "Become qualified (one person, one club, full course)", pence: 4900 },
  "group-experience-day": { name: "Group experience day (a private group of up to 5, one taster day)", pence: 4900 },
  "group-qualification": { name: "Group qualification (a private group of up to 5, become qualified)", pence: 9900 },
};

/** Group bookings rate: a flat £99 per group booking, for both teams and companies. */
export const CORPORATE_TEAMS_PENCE = 9900;

export type CorporateBand = "corporate-teams" | "corporate-company";

export const MATCH_FEE_PRICES: Record<string, { name: string; pence: number }> = {
  ...PRIVATE_MATCH_FEE_PRICES,
  "corporate-teams": { name: "Team or club booking (£99 per group booking)", pence: CORPORATE_TEAMS_PENCE },
  "corporate-company": {
    name: "Company booking (£99 per group booking, with one named contact and an invoice for your accounts)",
    pence: CORPORATE_TEAMS_PENCE,
  },
};
