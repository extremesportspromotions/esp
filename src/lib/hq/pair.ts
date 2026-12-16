/**
 * Card 1, Stage 5C: the paired "Student vs Coach" matching window.
 * Pure logic only: no database, no network, no server-only imports, so the page, the actions and the tests share it.
 * Nine rows. Each row compares what the student asked for with what the club or coach offers, and ends in one of four
 * statuses. Only sport, level and age can block "Mark as matched"; every other row is a warning.
 * The saved edits live in the existing match.form JSON under "pair". Nothing here needs a new column.
 */
import { DAYS, DAY_LABEL, LEVELS, MONTH_LABEL, LEVEL_LABEL, YESNO_LABEL, gbp, type Day, type Level, type YesNo } from "@/lib/hq/cvDetailShared";

export type RowId = "sport" | "level" | "age" | "place" | "dates" | "budget" | "group" | "insurance" | "medical";
export const ROW_IDS: RowId[] = ["sport", "level", "age", "place", "dates", "budget", "group", "insurance", "medical"];
export const ROW_TITLE: Record<RowId, string> = {
  sport: "Sport",
  level: "Level",
  age: "Age and under-18s",
  place: "Location and travel",
  dates: "Dates",
  budget: "Budget and the club's own price",
  group: "Group size",
  insurance: "Insurance",
  medical: "Medical and access",
};
/** The rows that can stop "Mark as matched". */
export const BLOCKING: RowId[] = ["sport", "level", "age"];

export type Status = "met" | "not_met" | "unknown" | "not_needed";
export const STATUS_WORD: Record<Status, string> = { met: "Met", not_met: "Not met", unknown: "Unknown", not_needed: "Not needed" };
export const STATUSES: Status[] = ["met", "not_met", "unknown", "not_needed"];

/** Everything the student side can hold. null or "" means "not collected". */
export type StudentAns = {
  sport: string;
  level: "" | Level;
  experience: string; // 5D: not collected yet
  ageBand: string; // "under-18", "18-24" ... "55-plus"
  ageYears: number | null; // 5D: not collected yet
  under18: boolean;
  town: string;
  travelMiles: number | null; // 9999 means anywhere in the UK
  dates: string;
  flexible: boolean; // 5D: not collected yet
  budgetMax: number | null; // pounds, 5D: not collected yet
  solo: boolean;
  groupSize: number | null;
};
export type CoachAns = {
  sports: string[];
  levels: Level[];
  ageMin: number | null;
  ageMax: number | null;
  takesUnder18: "" | YesNo;
  radius: number | null;
  months: number[];
  days: Day[];
  availNote: string;
  priceFrom: number | null; // pence
  priceTo: number | null; // pence
  priceUnit: "" | "person" | "group";
  priceNote: string;
  capacity: number | null;
  insuranceStatus: "unknown" | "confirmed" | "expired";
  insuranceExpiry: string; // yyyy-mm-dd or ""
};
export type Sensitive = {
  student?: string; // what the student said about medical needs or access
  coachAccess?: "" | YesNo;
  coachNotes?: string;
  status?: Status;
};
export type Edits = {
  v: 1;
  s: Partial<StudentAns>;
  c: Partial<CoachAns>;
  set: Partial<Record<RowId, { status: Status; reason: string }>>;
  override?: { reason: string; rows: RowId[]; cv: string | null; at: string };
  sensitive?: Sensitive;
};
export const EMPTY_EDITS: Edits = { v: 1, s: {}, c: {}, set: {} };

// ---------- Cleaning (anything read back from JSON goes through here) ----------
const isRow = (x: unknown): x is RowId => typeof x === "string" && (ROW_IDS as string[]).includes(x);
const isStatus = (x: unknown): x is Status => typeof x === "string" && (STATUSES as string[]).includes(x);
const numOrNull = (x: unknown, max = 100000): number | null =>
  typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= max ? x : null;
const strOf = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");

export function cleanSensitive(r: unknown): Sensitive | undefined {
  if (!r || typeof r !== "object") return undefined;
  const o = r as Record<string, unknown>;
  const out: Sensitive = {};
  const student = strOf(o.student, 1000);
  if (student) out.student = student;
  if (o.coachAccess === "yes" || o.coachAccess === "no" || o.coachAccess === "unknown") out.coachAccess = o.coachAccess;
  const cn = strOf(o.coachNotes, 500);
  if (cn) out.coachNotes = cn;
  if (isStatus(o.status)) out.status = o.status;
  return Object.keys(out).length ? out : undefined;
}

export function cleanEdits(raw: unknown): Edits {
  const out: Edits = { v: 1, s: {}, c: {}, set: {} };
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  const s = (r.s && typeof r.s === "object" ? r.s : {}) as Record<string, unknown>;
  if (typeof s.sport === "string") out.s.sport = s.sport.slice(0, 60);
  if (s.level === "" || (LEVELS as readonly string[]).includes(s.level as string)) out.s.level = s.level as "" | Level;
  if (typeof s.experience === "string") out.s.experience = s.experience.slice(0, 200);
  if (typeof s.ageBand === "string") out.s.ageBand = s.ageBand.slice(0, 20);
  if ("ageYears" in s) out.s.ageYears = numOrNull(s.ageYears, 120);
  if (typeof s.under18 === "boolean") out.s.under18 = s.under18;
  if (typeof s.town === "string") out.s.town = s.town.slice(0, 120);
  if ("travelMiles" in s) out.s.travelMiles = numOrNull(s.travelMiles, 9999);
  if (typeof s.dates === "string") out.s.dates = s.dates.slice(0, 200);
  if (typeof s.flexible === "boolean") out.s.flexible = s.flexible;
  if ("budgetMax" in s) out.s.budgetMax = numOrNull(s.budgetMax, 100000);
  if (typeof s.solo === "boolean") out.s.solo = s.solo;
  if ("groupSize" in s) out.s.groupSize = numOrNull(s.groupSize, 999);
  const c = (r.c && typeof r.c === "object" ? r.c : {}) as Record<string, unknown>;
  if (Array.isArray(c.sports)) out.c.sports = c.sports.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 60)).slice(0, 60);
  if (Array.isArray(c.levels)) out.c.levels = c.levels.filter((x): x is Level => (LEVELS as readonly string[]).includes(x as string));
  if ("ageMin" in c) out.c.ageMin = numOrNull(c.ageMin, 120);
  if ("ageMax" in c) out.c.ageMax = numOrNull(c.ageMax, 120);
  if (c.takesUnder18 === "" || c.takesUnder18 === "yes" || c.takesUnder18 === "no" || c.takesUnder18 === "unknown") out.c.takesUnder18 = c.takesUnder18;
  if ("radius" in c) out.c.radius = numOrNull(c.radius, 9999);
  if (Array.isArray(c.months)) out.c.months = c.months.filter((x): x is number => Number.isInteger(x) && x >= 1 && x <= 12);
  if (Array.isArray(c.days)) out.c.days = c.days.filter((x): x is Day => (DAYS as readonly string[]).includes(x as string));
  if (typeof c.availNote === "string") out.c.availNote = c.availNote.slice(0, 300);
  if ("priceFrom" in c) out.c.priceFrom = numOrNull(c.priceFrom, 100_000_00);
  if ("priceTo" in c) out.c.priceTo = numOrNull(c.priceTo, 100_000_00);
  if (c.priceUnit === "" || c.priceUnit === "person" || c.priceUnit === "group") out.c.priceUnit = c.priceUnit;
  if ("capacity" in c) out.c.capacity = numOrNull(c.capacity, 999);
  if (c.insuranceStatus === "unknown" || c.insuranceStatus === "confirmed" || c.insuranceStatus === "expired") out.c.insuranceStatus = c.insuranceStatus;
  if (typeof c.insuranceExpiry === "string" && /^(\d{4}-\d{2}-\d{2})?$/.test(c.insuranceExpiry)) out.c.insuranceExpiry = c.insuranceExpiry;
  const set = (r.set && typeof r.set === "object" ? r.set : {}) as Record<string, unknown>;
  for (const k of Object.keys(set)) {
    const v = set[k] as { status?: unknown; reason?: unknown } | null;
    if (isRow(k) && k !== "medical" && v && isStatus(v.status)) out.set[k] = { status: v.status, reason: strOf(v.reason, 200) };
  }
  const o = r.override as { reason?: unknown; rows?: unknown; cv?: unknown; at?: unknown } | undefined;
  if (o && typeof o === "object") {
    const reason = strOf(o.reason, 200);
    const rows = Array.isArray(o.rows) ? o.rows.filter(isRow) : [];
    if (reason && rows.length) out.override = { reason, rows, cv: typeof o.cv === "string" ? o.cv : null, at: strOf(o.at, 40) };
  }
  const sens = cleanSensitive(r.sensitive);
  if (sens) out.sensitive = sens;
  return out;
}

// ---------- Reading the plain text of a booking ----------
export function levelFromText(t: string): "" | Level {
  const s = t.toLowerCase();
  if (s.includes("begin")) return "beginner";
  if (s.includes("inter")) return "intermediate";
  if (s.includes("adv") || s.includes("expert")) return "advanced";
  return "";
}
export function travelFromText(t: string): number | null {
  const s = t.toLowerCase();
  if (s.includes("anywhere")) return 9999;
  const m = /(\d{1,4})/.exec(s);
  return m ? Number(m[1]) : null;
}
export const AGE_BANDS: { value: string; label: string }[] = [
  { value: "under-18", label: "Under 18" },
  { value: "18-24", label: "18 to 24" },
  { value: "25-34", label: "25 to 34" },
  { value: "35-44", label: "35 to 44" },
  { value: "45-54", label: "45 to 54" },
  { value: "55-plus", label: "55 and over" },
];
export function ageRange(band: string, years: number | null): [number, number] | null {
  if (years != null) return [years, years];
  if (band === "under-18") return [0, 17];
  if (band === "55-plus") return [55, 120];
  const m = /^(\d{2})-(\d{2})$/.exec(band);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
const MONTH_WORDS: [RegExp, number][] = [
  [/\b(january|jan)\b/, 1], [/\b(february|feb)\b/, 2], [/\b(march|mar)\b/, 3], [/\b(april|apr)\b/, 4], [/\bmay\b/, 5], [/\b(june|jun)\b/, 6],
  [/\b(july|jul)\b/, 7], [/\b(august|aug)\b/, 8], [/\b(september|sept|sep)\b/, 9], [/\b(october|oct)\b/, 10], [/\b(november|nov)\b/, 11], [/\b(december|dec)\b/, 12],
];
/** Months mentioned in free text ("Saturday 13 March", "summer 2027"). An empty list means "couldn't tell". */
export function monthsFromText(t: string): number[] {
  const s = t.toLowerCase();
  const out = new Set<number>();
  for (const [re, n] of MONTH_WORDS) if (re.test(s)) out.add(n);
  // "28 June 2027 to 3 August 2027" also covers July: fill the months between the first and last one written.
  if (/\bto\b|\buntil\b|\s-\s|–/.test(s) && out.size >= 2) {
    const at = MONTH_WORDS.map(([re, n]) => [s.search(re), n] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
    for (let m = at[0][1], guard = 0; guard < 12; guard++, m = (m % 12) + 1) {
      out.add(m);
      if (m === at[at.length - 1][1]) break;
    }
  }
  if (/\bspring\b/.test(s)) [3, 4, 5].forEach((n) => out.add(n));
  if (/\bsummer\b/.test(s)) [6, 7, 8].forEach((n) => out.add(n));
  if (/\b(autumn|fall)\b/.test(s)) [9, 10, 11].forEach((n) => out.add(n));
  if (/\bwinter\b/.test(s)) [12, 1, 2].forEach((n) => out.add(n));
  return [...out].sort((a, b) => a - b);
}
export const looksFlexible = (t: string) => /\b(flexible|any ?time|anytime|whenever)\b/i.test(t);

/** Straight-line miles between two points (the same sum the CV Bank distance sort uses). */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}

// ---------- The two sides, before and after edits ----------
export type StudentSource = {
  sport_id: string;
  kind: "individual" | "group" | "company" | string;
  age_band: string;
  travel: string;
  under_18: boolean;
  form: { level: string; dates: string; location: string; groupSize: string; under18: boolean };
  /** 5D. Absent (or detail false) when migration 0005 is not applied. */
  detail?: boolean;
  experience?: string; // already a label, e.g. "A few times"
  ageYears?: number | null;
  flexible?: boolean;
  budgetMax?: number | null; // pounds, top of the band they chose
  /** Only the medical text the student consented to share, and not cleared. Empty otherwise. */
  medical?: string;
};
export type CoachSource = {
  sport_ids: string[];
  levels: Level[];
  ageMin: number | null;
  ageMax: number | null;
  takesUnder18: "" | YesNo;
  radius: number | null;
  months: number[];
  days: Day[];
  availNote: string;
  priceFrom: number | null;
  priceTo: number | null;
  priceUnit: "" | "person" | "group";
  priceNote: string;
  capacity: number | null;
  insuranceStatus: "unknown" | "confirmed" | "expired";
  insuranceExpiry: string;
  accessOk: "" | YesNo;
  accessNotes: string;
  hasDetail: boolean; // false when migration 0006 is not applied
};

export function studentPrefill(b: StudentSource): StudentAns {
  const size = Number.parseInt(b.form.groupSize, 10);
  return {
    sport: b.sport_id,
    level: levelFromText(b.form.level),
    experience: b.experience ?? "",
    ageBand: b.age_band,
    ageYears: b.ageYears ?? null,
    under18: b.form.under18 || b.under_18 || b.age_band === "under-18",
    town: b.form.location,
    travelMiles: travelFromText(b.travel),
    dates: b.form.dates,
    flexible: b.flexible ?? false,
    budgetMax: b.budgetMax ?? null,
    solo: b.kind === "individual",
    groupSize: Number.isFinite(size) && size > 0 ? size : null,
  };
}
export function coachPrefill(c: CoachSource): CoachAns {
  return {
    sports: c.sport_ids,
    levels: c.levels,
    ageMin: c.ageMin,
    ageMax: c.ageMax,
    takesUnder18: c.takesUnder18,
    radius: c.radius,
    months: c.months,
    days: c.days,
    availNote: c.availNote,
    priceFrom: c.priceFrom,
    priceTo: c.priceTo,
    priceUnit: c.priceUnit,
    priceNote: c.priceNote,
    capacity: c.capacity,
    insuranceStatus: c.insuranceStatus,
    insuranceExpiry: c.insuranceExpiry,
  };
}

// ---------- Working out each row ----------
export type PairRow = {
  id: RowId;
  title: string;
  auto: Status; // worked out from the two sides
  status: Status; // what counts (a hand-set status wins)
  byHand: boolean;
  why: string; // one plain sentence
  student: string[]; // lines to show
  coach: string[];
  edited: { student: boolean; coach: boolean };
};

type Ctx = {
  studentDetail: boolean;
  s: StudentAns;
  c: CoachAns;
  sportLabel: (id: string) => string;
  miles: number | null; // distance between the student's town and the coach's base, if known
  coachTown: string;
  hasCoach: boolean;
  hasDetail: boolean;
  accessOk: "" | YesNo;
  sensitive?: Sensitive;
};
type Ev = { auto: Status; why: string; student: string[]; coach: string[] };

const NC = "Not yet collected";
const monthsLabel = (ms: number[]) => (ms.length ? ms.map((m) => MONTH_LABEL[m - 1]).join(", ") : "");
const pounds = (n: number) => `£${n}`;

function evSport({ s, c, sportLabel }: Ctx): Ev {
  const student = [s.sport ? sportLabel(s.sport) : NC];
  const coach = [c.sports.length ? c.sports.map(sportLabel).join(", ") : "No sport set on their entry"];
  if (!s.sport || !c.sports.length) return { auto: "unknown", why: "One side has no sport yet.", student, coach };
  return c.sports.includes(s.sport)
    ? { auto: "met", why: `${sportLabel(s.sport)} is on their list.`, student, coach }
    : { auto: "not_met", why: `${sportLabel(s.sport)} isn't on their list.`, student, coach };
}
function evLevel({ s, c }: Ctx): Ev {
  const student = [s.level ? LEVEL_LABEL[s.level] : NC, `Experience: ${s.experience || NC.toLowerCase()}`];
  const coach = [c.levels.length ? c.levels.map((l) => LEVEL_LABEL[l]).join(", ") : NC];
  if (!s.level) return { auto: "unknown", why: "The student's level isn't known yet.", student, coach };
  if (!c.levels.length) return { auto: "unknown", why: "They haven't said which levels they coach.", student, coach };
  return c.levels.includes(s.level)
    ? { auto: "met", why: `They coach ${LEVEL_LABEL[s.level].toLowerCase()}s.`, student, coach }
    : { auto: "not_met", why: `They don't list ${LEVEL_LABEL[s.level].toLowerCase()} as a level they coach.`, student, coach };
}
function evAge({ s, c }: Ctx): Ev {
  const range = ageRange(s.ageBand, s.ageYears);
  const band = AGE_BANDS.find((b) => b.value === s.ageBand)?.label;
  const student = [
    [band ?? NC, s.ageYears != null ? `exactly ${s.ageYears}` : ""].filter(Boolean).join(", "),
    s.under18 ? "Under 18: yes" : "Under 18: no",
  ];
  const lo = c.ageMin;
  const hi = c.ageMax;
  const coach = [
    lo != null && hi != null ? `Ages ${lo} to ${hi}` : lo != null ? `From ${lo}` : hi != null ? `Up to ${hi}` : `Ages: ${NC.toLowerCase()}`,
    `Takes under-18s: ${c.takesUnder18 ? YESNO_LABEL[c.takesUnder18] : NC.toLowerCase()}`,
  ];
  let red = "";
  let amber = false;
  if (s.under18) {
    if (c.takesUnder18 === "no") red = "They don't take under-18s.";
    else if (c.takesUnder18 !== "yes") amber = true;
  }
  if (range && (lo != null || hi != null)) {
    const l = lo ?? 0;
    const h = hi ?? 120;
    if (range[1] < l || range[0] > h) red ||= "The student's age is outside the ages they take.";
    else if (range[0] < l || range[1] > h) amber = true;
  } else if (!s.under18 || c.takesUnder18 === "yes") {
    if (!range || (lo == null && hi == null)) amber = true;
  }
  if (red) return { auto: "not_met", why: red, student, coach };
  if (amber) return { auto: "unknown", why: !range ? "The student's age isn't known yet." : "Not enough about the ages they take to be sure.", student, coach };
  return { auto: "met", why: s.under18 ? "They take under-18s and the age fits." : "The age fits.", student, coach };
}
function evPlace({ s, c, miles, coachTown }: Ctx): Ev {
  const reach = s.travelMiles == null ? "" : s.travelMiles >= 9999 ? "Will travel anywhere in the UK" : `Will travel up to ${s.travelMiles} miles`;
  const student = [s.town || NC, reach || `Travel: ${NC.toLowerCase()}`];
  const coach = [
    coachTown || NC,
    c.radius == null ? `Travel: ${NC.toLowerCase()}` : c.radius === 0 ? "Students come to their base" : `Will travel up to ${c.radius} miles`,
  ];
  if (miles == null) return { auto: "unknown", why: s.town ? "Couldn't work out the distance. Check by hand." : "The student's town isn't known yet.", student, coach };
  const d = Math.round(miles);
  student.push(`About ${d} miles apart`);
  const reaches = [s.travelMiles, c.radius].filter((x): x is number => x != null);
  if (!reaches.length) return { auto: "unknown", why: `About ${d} miles apart. Neither side has said how far they will travel.`, student, coach };
  const best = Math.max(...reaches);
  return miles <= best
    ? { auto: "met", why: `About ${d} miles apart, within what one side will travel.`, student, coach }
    : { auto: "not_met", why: `About ${d} miles apart, further than either side will travel.`, student, coach };
}
function evDates({ s, c, studentDetail }: Ctx): Ev {
  const student = [s.dates || NC, s.flexible ? "Flexible" : studentDetail ? "Not flexible" : "Flexible tick: not yet collected"];
  const avail = [monthsLabel(c.months), c.days.length ? c.days.map((d) => DAY_LABEL[d]).join(", ") : ""].filter(Boolean).join(" · ");
  const coach = [avail || NC, c.availNote].filter(Boolean);
  if (s.flexible || looksFlexible(s.dates)) return { auto: "met", why: "The student is flexible on dates.", student, coach };
  const sm = monthsFromText(s.dates);
  if (!s.dates.trim()) return { auto: "unknown", why: "The student's dates aren't collected yet.", student, coach };
  if (!c.months.length) return { auto: "unknown", why: "They haven't said which months they're available.", student, coach };
  if (!sm.length) return { auto: "unknown", why: "Couldn't read a month from the student's dates. Check by hand.", student, coach };
  return sm.some((m) => c.months.includes(m))
    ? { auto: "met", why: "The student's month is one they're available.", student, coach }
    : { auto: "not_met", why: "The student's month isn't one they list as available.", student, coach };
}
function evBudget({ s, c, studentDetail }: Ctx): Ev {
  const unit = c.priceUnit ? ` per ${c.priceUnit}` : "";
  const price =
    c.priceFrom != null && c.priceTo != null
      ? c.priceFrom === c.priceTo ? `${gbp(c.priceFrom)}${unit}` : `${gbp(c.priceFrom)} to ${gbp(c.priceTo)}${unit}`
      : c.priceFrom != null ? `From ${gbp(c.priceFrom)}${unit}` : c.priceTo != null ? `Up to ${gbp(c.priceTo)}${unit}` : "";
  const student = [
    s.budgetMax != null
      ? s.budgetMax >= 100000 ? "Over £400 for the club's own charge" : `Up to ${pounds(s.budgetMax)} for the club's own charge`
      : studentDetail ? "No budget given" : `Budget: ${NC.toLowerCase()}`,
  ];
  const coach = [price ? `Their own charge: ${price}` : `Their own charge: ${NC.toLowerCase()}`, c.priceNote ? `Note: ${c.priceNote}` : ""].filter(Boolean);
  const low = c.priceFrom ?? c.priceTo;
  if (s.budgetMax == null || low == null) return { auto: "unknown", why: s.budgetMax == null ? (studentDetail ? "The student didn't give a budget." : "The student's budget isn't collected yet.") : "They haven't given their own price yet.", student, coach };
  return s.budgetMax * 100 >= low
    ? { auto: "met", why: "Their price starts within the student's budget.", student, coach }
    : { auto: "not_met", why: "Their price starts above the student's budget.", student, coach };
}
function evGroup({ s, c }: Ctx): Ev {
  const student = [s.solo ? "Just one student" : s.groupSize != null ? `${s.groupSize} people` : "Group size: not yet collected"];
  const coach = [c.capacity != null ? `Up to ${c.capacity} people` : `Group size: ${NC.toLowerCase()}`];
  if (s.solo) return { auto: "not_needed", why: "It's one student, so group size doesn't matter.", student, coach };
  if (s.groupSize == null || c.capacity == null) return { auto: "unknown", why: "One side hasn't given a group size.", student, coach };
  return c.capacity >= s.groupSize
    ? { auto: "met", why: "They can take a group this size.", student, coach }
    : { auto: "not_met", why: `They take up to ${c.capacity}, and the group is ${s.groupSize}.`, student, coach };
}
function evInsurance({ c }: Ctx): Ev {
  const student = ["Nothing to ask the student"];
  let word = "Not confirmed yet";
  let auto: Status = "unknown";
  let why = "Their insurance hasn't been confirmed.";
  if (c.insuranceStatus === "expired") { word = "Expired"; auto = "not_met"; why = "Their insurance has expired."; }
  else if (c.insuranceStatus === "confirmed") {
    const t = c.insuranceExpiry ? Date.parse(`${c.insuranceExpiry}T23:59:59Z`) : NaN;
    if (Number.isFinite(t) && t < Date.now()) { word = `Ended ${c.insuranceExpiry}`; auto = "not_met"; why = "Their insurance has ended."; }
    else if (Number.isFinite(t) && t - Date.now() < 30 * 86_400_000) { word = `Confirmed, ends ${c.insuranceExpiry}`; auto = "met"; why = "Insured, but it ends within 30 days."; }
    else { word = c.insuranceExpiry ? `Confirmed until ${c.insuranceExpiry}` : "Confirmed"; auto = "met"; why = "Insurance is confirmed."; }
  }
  return { auto, why, student, coach: [word] };
}
function evMedical({ c, sensitive }: Ctx & { accessOk: "" | YesNo }): Ev {
  const text = sensitive?.student?.trim() ?? "";
  const access = sensitive?.coachAccess ?? undefined;
  const ok = access ?? ""; // an edit made here wins over the CV entry's own answer (set in the caller)
  void c;
  const student = [text ? text : "Nothing to report"];
  const coach = [ok ? `Can accommodate: ${YESNO_LABEL[ok]}` : `Access needs: ${NC.toLowerCase()}`, sensitive?.coachNotes ?? ""].filter(Boolean);
  if (!text) return { auto: "not_needed", why: "The student hasn't mentioned anything.", student, coach };
  if (ok === "yes") return { auto: "met", why: "They can accommodate what the student mentioned.", student, coach };
  if (ok === "no") return { auto: "not_met", why: "They say they can't accommodate this.", student, coach };
  return { auto: "unknown", why: "Check with the club or coach.", student, coach };
}

const EVAL: Record<RowId, (c: Ctx) => Ev> = {
  sport: evSport, level: evLevel, age: evAge, place: evPlace, dates: evDates, budget: evBudget, group: evGroup, insurance: evInsurance, medical: evMedical,
};

const S_KEYS: Record<RowId, (keyof StudentAns)[]> = {
  sport: ["sport"], level: ["level", "experience"], age: ["ageBand", "ageYears", "under18"], place: ["town", "travelMiles"],
  dates: ["dates", "flexible"], budget: ["budgetMax"], group: ["solo", "groupSize"], insurance: [], medical: [],
};
const C_KEYS: Record<RowId, (keyof CoachAns)[]> = {
  sport: ["sports"], level: ["levels"], age: ["ageMin", "ageMax", "takesUnder18"], place: ["radius"],
  dates: ["months", "days", "availNote"], budget: ["priceFrom", "priceTo", "priceUnit"], group: ["capacity"],
  insurance: ["insuranceStatus", "insuranceExpiry"], medical: [],
};
export const studentKeysOf = (r: RowId) => S_KEYS[r];
export const coachKeysOf = (r: RowId) => C_KEYS[r];

export type PairInput = {
  student: StudentSource;
  coach: CoachSource | null; // null when no club or coach is chosen yet
  edits: Edits;
  miles: number | null;
  coachTown: string;
  cvId: string | null;
  sportLabel: (id: string) => string;
};
export type PairResult = {
  rows: PairRow[];
  s: StudentAns;
  c: CoachAns;
  met: number;
  counted: number; // rows that count (everything except Not needed)
  counts: Record<Status, number>;
  blockers: RowId[]; // red rows on sport, level or age that aren't covered by an override
  overridden: boolean;
  override: Edits["override"] | null;
};

export const EMPTY_COACH: CoachSource = {
  sport_ids: [], levels: [], ageMin: null, ageMax: null, takesUnder18: "", radius: null, months: [], days: [], availNote: "",
  priceFrom: null, priceTo: null, priceUnit: "", priceNote: "", capacity: null, insuranceStatus: "unknown", insuranceExpiry: "",
  accessOk: "", accessNotes: "", hasDetail: false,
};

export function evaluatePair(i: PairInput): PairResult {
  const hasCoach = Boolean(i.coach);
  const src = i.coach ?? EMPTY_COACH;
  const s: StudentAns = { ...studentPrefill(i.student), ...i.edits.s };
  const c: CoachAns = { ...coachPrefill(src), ...i.edits.c };
  const sens: Sensitive = { ...(i.edits.sensitive ?? {}) };
  // What the student wrote and agreed to share fills in until an edit is made here.
  if (sens.student === undefined && i.student.medical) sens.student = i.student.medical;
  // The CV entry's own access answer fills in until an edit is made here.
  if (sens.coachAccess === undefined && src.accessOk) sens.coachAccess = src.accessOk;
  if (sens.coachNotes === undefined && src.accessNotes) sens.coachNotes = src.accessNotes;
  const ctx: Ctx = { studentDetail: Boolean(i.student.detail), s, c, sportLabel: i.sportLabel, miles: i.miles, coachTown: i.coachTown, hasCoach, hasDetail: src.hasDetail, accessOk: src.accessOk, sensitive: sens };
  const rows: PairRow[] = ROW_IDS.map((id) => {
    const ev = EVAL[id](ctx);
    const hand = id === "medical" ? (i.edits.sensitive?.status ? { status: i.edits.sensitive.status, reason: "" } : undefined) : i.edits.set[id];
    return {
      id,
      title: ROW_TITLE[id],
      auto: ev.auto,
      status: hand ? hand.status : ev.auto,
      byHand: Boolean(hand),
      why: hand ? (hand.reason ? `Set by hand: ${hand.reason}` : "Set by hand.") + (ev.auto !== hand.status ? ` The sums said ${STATUS_WORD[ev.auto]}.` : "") : ev.why,
      student: ev.student,
      coach: hasCoach ? ev.coach : ["No club or coach chosen yet"],
      edited: {
        student: S_KEYS[id].some((k) => k in i.edits.s) || (id === "medical" && Boolean(i.edits.sensitive?.student)),
        coach: C_KEYS[id].some((k) => k in i.edits.c) || (id === "medical" && (i.edits.sensitive?.coachAccess !== undefined || i.edits.sensitive?.coachNotes !== undefined)),
      },
    };
  });
  // With no club chosen yet, nothing can be compared: every side-by-side row stays Unknown.
  if (!hasCoach) for (const r of rows) if (!r.byHand && r.auto !== "not_needed") { r.status = "unknown"; r.why = "Choose a club or coach to compare."; }
  const counts: Record<Status, number> = { met: 0, not_met: 0, unknown: 0, not_needed: 0 };
  for (const r of rows) counts[r.status]++;
  const ov = i.edits.override && i.edits.override.cv === i.cvId ? i.edits.override : null;
  const reds = rows.filter((r) => BLOCKING.includes(r.id) && r.status === "not_met").map((r) => r.id);
  const blockers = reds.filter((id) => !(ov && ov.rows.includes(id)));
  return {
    rows, s, c,
    met: counts.met,
    counted: rows.length - counts.not_needed,
    counts,
    blockers,
    overridden: reds.length > 0 && blockers.length === 0,
    override: ov,
  };
}

export const FLASH_PAIR_BLOCK = "Matched is blocked while sport, level or age is Not met. Fix the row, or record a reason in the matching window.";
