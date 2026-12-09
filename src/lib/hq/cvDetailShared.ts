/**
 * Card 1, Stage 5B: the coach-side detail fields on a CV Bank entry (migration 0006_c1_cv_detail).
 * Pure helpers only (no database, no server-only), so forms, panels and the CSV can share them.
 * A null value always means "not collected yet", which is different from an answer of "Not sure".
 */
export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export const MONTH_LABEL = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
export const DAY_LABEL: Record<Day, string> = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

export type YesNo = "yes" | "no" | "unknown";
export const YESNO_LABEL: Record<YesNo, string> = { yes: "Yes", no: "No", unknown: "Not sure" };
export type PriceUnit = "person" | "group";

/** The columns as they come back from the database. Every one is undefined when migration 0006 is not applied yet. */
export type CvDetailColumns = {
  levels_coached?: string[] | null;
  age_min?: number | null;
  age_max?: number | null;
  accepts_under_18?: YesNo | null;
  travel_radius_miles?: number | null;
  availability_months?: number[] | null;
  availability_days?: string[] | null;
  availability_note?: string | null;
  price_from_pence?: number | null;
  price_to_pence?: number | null;
  price_unit?: PriceUnit | null;
  governing_body?: string | null;
  accommodates_access?: YesNo | null;
  access_notes?: string | null;
};

/** What the form sends (already checked). Empty strings and empty lists mean "not collected". */
export type CvDetailInput = {
  levels: Level[];
  ageMin: number | null;
  ageMax: number | null;
  takesUnder18: "" | YesNo;
  travelMiles: number | null;
  months: number[];
  days: Day[];
  availNote: string;
  priceFromPence: number | null;
  priceToPence: number | null;
  priceUnit: "" | PriceUnit;
  governingBody: string;
  accessOk: "" | YesNo;
  accessNotes: string;
};

export const EMPTY_DETAIL: CvDetailInput = {
  levels: [], ageMin: null, ageMax: null, takesUnder18: "", travelMiles: null, months: [], days: [], availNote: "",
  priceFromPence: null, priceToPence: null, priceUnit: "", governingBody: "", accessOk: "", accessNotes: "",
};

/** True when the database has the columns (the row carries the keys, even if their values are null). */
export const hasDetailColumns = (r: CvDetailColumns) => r.levels_coached !== undefined;

export function detailFromRow(r: CvDetailColumns): CvDetailInput {
  return {
    levels: (r.levels_coached ?? []).filter((l): l is Level => (LEVELS as readonly string[]).includes(l)),
    ageMin: r.age_min ?? null,
    ageMax: r.age_max ?? null,
    takesUnder18: r.accepts_under_18 ?? "",
    travelMiles: r.travel_radius_miles ?? null,
    months: r.availability_months ?? [],
    days: (r.availability_days ?? []).filter((d): d is Day => (DAYS as readonly string[]).includes(d)),
    availNote: r.availability_note ?? "",
    priceFromPence: r.price_from_pence ?? null,
    priceToPence: r.price_to_pence ?? null,
    priceUnit: r.price_unit ?? "",
    governingBody: r.governing_body ?? "",
    accessOk: r.accommodates_access ?? "",
    accessNotes: r.access_notes ?? "",
  };
}

export const gbp = (pence: number) => {
  const p = pence / 100;
  return `£${Number.isInteger(p) ? p : p.toFixed(2)}`;
};
export const penceToField = (p: number | null) => (p == null ? "" : String(p / 100));

function monthsText(ms: number[]): string {
  const s = [...new Set(ms)].filter((m) => m >= 1 && m <= 12).sort((a, b) => a - b);
  if (!s.length) return "";
  if (s.length === 12) return "All year";
  // Collapse runs: 4,5,6,7,8,9 -> "Apr to Sep"
  const runs: number[][] = [];
  for (const m of s) {
    const last = runs[runs.length - 1];
    if (last && m === last[last.length - 1] + 1) last.push(m);
    else runs.push([m]);
  }
  return runs.map((r) => (r.length >= 3 ? `${MONTH_LABEL[r[0] - 1]} to ${MONTH_LABEL[r[r.length - 1] - 1]}` : r.map((m) => MONTH_LABEL[m - 1]).join(", "))).join(", ");
}

export type DetailRow = { k: string; v: string | null };

/** Display rows in a fixed order. v is null when that answer has not been collected. */
export function detailRows(d: CvDetailInput): DetailRow[] {
  const age =
    d.ageMin != null && d.ageMax != null ? `${d.ageMin} to ${d.ageMax}` : d.ageMin != null ? `From ${d.ageMin}` : d.ageMax != null ? `Up to ${d.ageMax}` : null;
  const travel =
    d.travelMiles == null ? null : d.travelMiles === 0 ? "Students come to their base" : `Up to ${d.travelMiles} ${d.travelMiles === 1 ? "mile" : "miles"}`;
  const when = [monthsText(d.months), d.days.length === 7 ? "Any day" : d.days.map((x) => DAY_LABEL[x]).join(", ")].filter(Boolean).join(" · ");
  const availability = [when, d.availNote].filter(Boolean).join(". ") || null;
  const unit = d.priceUnit ? ` per ${d.priceUnit}` : "";
  const price =
    d.priceFromPence != null && d.priceToPence != null
      ? d.priceFromPence === d.priceToPence
        ? `${gbp(d.priceFromPence)}${unit}`
        : `${gbp(d.priceFromPence)} to ${gbp(d.priceToPence)}${unit}`
      : d.priceFromPence != null
        ? `From ${gbp(d.priceFromPence)}${unit}`
        : d.priceToPence != null
          ? `Up to ${gbp(d.priceToPence)}${unit}`
          : null;
  const access = d.accessOk ? [YESNO_LABEL[d.accessOk], d.accessNotes].filter(Boolean).join(". ") : d.accessNotes || null;
  return [
    { k: "Levels coached", v: d.levels.length ? d.levels.map((l) => LEVEL_LABEL[l]).join(", ") : null },
    { k: "Ages taken", v: age },
    { k: "Takes under-18s", v: d.takesUnder18 ? YESNO_LABEL[d.takesUnder18] : null },
    { k: "Will travel", v: travel },
    { k: "Available", v: availability },
    { k: "Their own charge", v: price },
    { k: "Governing body", v: d.governingBody || null },
    { k: "Access needs", v: access },
  ];
}

/** Names (never values) of the fields that differ, for the activity log. */
export function detailChangedNames(a: CvDetailInput, b: CvDetailInput): string[] {
  const j = (x: unknown) => JSON.stringify(x);
  const out: string[] = [];
  if (j([...a.levels].sort()) !== j([...b.levels].sort())) out.push("levels coached");
  if (a.ageMin !== b.ageMin || a.ageMax !== b.ageMax) out.push("ages taken");
  if (a.takesUnder18 !== b.takesUnder18) out.push("takes under-18s");
  if (a.travelMiles !== b.travelMiles) out.push("travel distance");
  if (j([...a.months].sort((x, y) => x - y)) !== j([...b.months].sort((x, y) => x - y)) || j([...a.days].sort()) !== j([...b.days].sort()) || a.availNote !== b.availNote)
    out.push("availability");
  if (a.priceFromPence !== b.priceFromPence || a.priceToPence !== b.priceToPence || a.priceUnit !== b.priceUnit) out.push("their own charge");
  if (a.governingBody !== b.governingBody) out.push("governing body");
  if (a.accessOk !== b.accessOk || a.accessNotes !== b.accessNotes) out.push("access needs");
  return out;
}
