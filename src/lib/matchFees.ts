/** Match fee prices in pence. The server charges from this list, never from the browser. */

export const CORPORATE_TEAMS_PENCE = 9900;

export type CorporateBand = "corporate-teams" | "corporate-company";

export const MATCH_FEE_PRICES: Record<string, { name: string; pence: number }> = {
  "experience-day": { name: "Experience day, one person, one day", pence: 1900 },
  "become-qualified": { name: "Training, one person, one course", pence: 4900 },
  "corporate-teams": { name: "Group booking, up to 5 (£99)", pence: CORPORATE_TEAMS_PENCE },
  "corporate-company": {
    name: "Group booking, up to 5 (£99), with one named contact and an invoice for your accounts",
    pence: CORPORATE_TEAMS_PENCE,
  },
};
