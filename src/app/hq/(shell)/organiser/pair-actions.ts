"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import { getBooking } from "@/lib/hq/bookings";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { getCv, patchCv, type CvPatch } from "@/lib/hq/cvbank";
import { DAYS, LEVELS, type Day, type Level } from "@/lib/hq/cvDetailShared";
import { logAction } from "@/lib/hq/log";
import { getMatch, savePair } from "@/lib/hq/organiser";
import { buildPairView, coachSource, studentSource } from "@/lib/hq/pairServer";
import {
  BLOCKING,
  ROW_IDS,
  ROW_TITLE,
  STATUSES,
  EMPTY_COACH,
  coachKeysOf,
  coachPrefill,
  studentPrefill,
  studentKeysOf,
  type CoachAns,
  type Edits,
  type RowId,
  type Sensitive,
  type Status,
  type StudentAns,
} from "@/lib/hq/pair";

/** Stage 5C: saves from the matching window. Nothing here sends anything. Logs name the row, never the answers. */

const str = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const all = (f: FormData, k: string) => f.getAll(k).filter((v): v is string => typeof v === "string");
const num = (f: FormData, k: string, max: number): number | null => {
  const t = str(f, k, 12);
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};
const whole = (f: FormData, k: string, max: number) => {
  const n = num(f, k, max);
  return n == null ? null : Math.round(n);
};
const pence = (f: FormData, k: string): number | null => {
  const n = num(f, k, 100000);
  return n == null ? null : Math.round(n * 100);
};
const rowOf = (f: FormData): RowId | null => {
  const r = str(f, "row", 20);
  return (ROW_IDS as string[]).includes(r) ? (r as RowId) : null;
};
const log = async (action: Parameters<typeof logAction>[0], id: string, detail?: string) =>
  logAction(action, await callerHash(), { card: "c1", entityType: "match", entityId: id, detail });

function back(f: FormData, id: string, flash: string, hash = "pair"): string {
  const q = str(f, "q", 300);
  const keep = /^[A-Za-z0-9=&%+._~-]*$/.test(q) ? new URLSearchParams(q) : new URLSearchParams();
  keep.delete("saved");
  keep.set("saved", flash);
  return `/hq/organiser/${id}?${keep.toString()}#${hash}`;
}

type Parsed = { s: Partial<StudentAns>; c: Partial<CoachAns>; sens?: Sensitive };

function parseRow(row: RowId, f: FormData): Parsed {
  const sports = new Set(HQ_SPORTS.map((s) => s.id));
  const p: Parsed = { s: {}, c: {} };
  switch (row) {
    case "sport": {
      const v = str(f, "s_sport", 60);
      p.s.sport = sports.has(v) ? v : "";
      p.c.sports = all(f, "c_sports").filter((x) => sports.has(x));
      break;
    }
    case "level": {
      const v = str(f, "s_level", 20);
      p.s.level = (LEVELS as readonly string[]).includes(v) ? (v as Level) : "";
      p.s.experience = str(f, "s_experience", 200);
      p.c.levels = all(f, "c_levels").filter((x): x is Level => (LEVELS as readonly string[]).includes(x));
      break;
    }
    case "age": {
      p.s.ageBand = str(f, "s_ageBand", 20);
      p.s.ageYears = whole(f, "s_ageYears", 120);
      p.s.under18 = f.get("s_under18") === "1";
      p.c.ageMin = whole(f, "c_ageMin", 120);
      p.c.ageMax = whole(f, "c_ageMax", 120);
      const t = str(f, "c_takesUnder18", 10);
      p.c.takesUnder18 = t === "yes" || t === "no" || t === "unknown" ? t : "";
      break;
    }
    case "place": {
      p.s.town = str(f, "s_town", 120);
      p.s.travelMiles = whole(f, "s_travelMiles", 9999);
      p.c.radius = whole(f, "c_radius", 9999);
      break;
    }
    case "dates": {
      p.s.dates = str(f, "s_dates", 200);
      p.s.flexible = f.get("s_flexible") === "1";
      p.c.months = all(f, "c_months").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 12);
      p.c.days = all(f, "c_days").filter((x): x is Day => (DAYS as readonly string[]).includes(x));
      p.c.availNote = str(f, "c_availNote", 300);
      break;
    }
    case "budget": {
      const b = num(f, "s_budgetMax", 100000);
      p.s.budgetMax = b == null ? null : Math.round(b);
      p.c.priceFrom = pence(f, "c_priceFrom");
      p.c.priceTo = pence(f, "c_priceTo");
      const u = str(f, "c_priceUnit", 10);
      p.c.priceUnit = u === "person" || u === "group" ? u : "";
      break;
    }
    case "group": {
      p.s.solo = f.get("s_solo") === "1";
      p.s.groupSize = whole(f, "s_groupSize", 999);
      p.c.capacity = whole(f, "c_capacity", 999);
      break;
    }
    case "insurance": {
      const st = str(f, "c_insuranceStatus", 12);
      p.c.insuranceStatus = st === "confirmed" || st === "expired" ? st : "unknown";
      const d = str(f, "c_insuranceExpiry", 10);
      p.c.insuranceExpiry = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "";
      break;
    }
    case "medical": {
      const a = str(f, "c_access", 10);
      p.sens = { student: str(f, "s_text", 1000), coachAccess: a === "yes" || a === "no" || a === "unknown" ? a : "", coachNotes: str(f, "c_notes", 500) };
      break;
    }
  }
  return p;
}

const same = (a: unknown, b: unknown) => {
  const norm = (x: unknown) => JSON.stringify(Array.isArray(x) ? [...x].sort() : (x ?? null) === "" ? null : x ?? null);
  return norm(a) === norm(b);
};

/**
 * Only answers that differ from the booking or the CV entry are kept as edits, so an untouched field keeps following
 * the booking and the CV entry, and the "edited" label only shows where something was really changed.
 */
function applyParsed(e: Edits, p: Parsed, preS: StudentAns, preC: CoachAns): Edits {
  const s: Record<string, unknown> = { ...e.s };
  const c: Record<string, unknown> = { ...e.c };
  for (const [k, v] of Object.entries(p.s)) if (same(v, (preS as Record<string, unknown>)[k])) delete s[k]; else s[k] = v;
  for (const [k, v] of Object.entries(p.c)) if (same(v, (preC as Record<string, unknown>)[k])) delete c[k]; else c[k] = v;
  const next: Edits = { ...e, s: s as Partial<StudentAns>, c: c as Partial<CoachAns>, set: { ...e.set } };
  if (p.sens) next.sensitive = { ...(e.sensitive ?? {}), ...p.sens };
  return next;
}

function cvPatchFor(row: RowId, c: CoachAns, sens?: Sensitive): CvPatch | null {
  switch (row) {
    case "sport": return { sportIds: c.sports };
    case "level": return { detail: { levels: c.levels } };
    case "age": return { detail: { ageMin: c.ageMin, ageMax: c.ageMax, takesUnder18: c.takesUnder18 } };
    case "place": return { detail: { travelMiles: c.radius } };
    case "dates": return { detail: { months: c.months, days: c.days, availNote: c.availNote } };
    case "budget": return { detail: { priceFromPence: c.priceFrom, priceToPence: c.priceTo, priceUnit: c.priceUnit } };
    case "group": return { groupCapacity: c.capacity };
    case "insurance": return { insuranceStatus: c.insuranceStatus, insuranceExpiry: c.insuranceExpiry || null };
    case "medical": return { detail: { accessOk: sens?.coachAccess ?? "", accessNotes: sens?.coachNotes ?? "" } };
  }
}

/** What each side would show with no edits at all (the booking and the CV entry as they are). */
async function prefills(m: NonNullable<Awaited<ReturnType<typeof getMatch>>>) {
  const [b, cv] = await Promise.all([getBooking(m.booking_id), m.cv_id ? getCv(m.cv_id) : Promise.resolve(null)]);
  if (!b) throw new Error("booking missing");
  return { preS: studentPrefill(studentSource(m, b)), preC: coachPrefill(coachSource(cv) ?? EMPTY_COACH), cv };
}

async function load(f: FormData) {
  await requireOwner();
  const id = str(f, "id", 40);
  const row = rowOf(f);
  const m = await getMatch(id);
  if (!m || !row) redirect(back(f, id, "missing", "pair"));
  if (m.status !== "draft" && m.status !== "matched") redirect(back(f, id, "closed", "pair"));
  return { id, row, m };
}

/** Saves one row's answers for this match only. */
export async function savePairRowAction(formData: FormData): Promise<void> {
  const { id, row, m } = await load(formData);
  const pre = await prefills(m);
  const next = applyParsed(m.pair, parseRow(row, formData), pre.preS, pre.preC);
  const ok = await savePair(id, next);
  if (!ok) redirect(back(formData, id, "closed"));
  await log(row === "medical" ? "pair_medical_saved" : "pair_row_saved", id, row === "medical" ? undefined : `Row: ${ROW_TITLE[row]}`);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, "pair_saved", `pair-${row}`));
}

/** Saves the row for this match and, after the confirming tap, writes the coach's side back to the CV entry too. */
export async function savePairRowToCvAction(formData: FormData): Promise<void> {
  const { id, row, m } = await load(formData);
  if (!m.cv_id) redirect(back(formData, id, "pair_nocv", `pair-${row}`));
  const parsed = parseRow(row, formData);
  const pre = await prefills(m);
  const merged = applyParsed(m.pair, parsed, pre.preS, pre.preC);
  const cv = await getCv(m.cv_id);
  if (!cv) redirect(back(formData, id, "missing", `pair-${row}`));
  const coachNow = { ...(await currentCoach(m, cv, merged)) };
  const patch = cvPatchFor(row, coachNow.c, coachNow.sens);
  if (!patch) redirect(back(formData, id, "pair_saved", `pair-${row}`));
  const r = await patchCv(m.cv_id, patch);
  // The CV entry now holds these answers, so the match-only copies of this row's coach side are dropped.
  const next: Edits = { ...merged, c: { ...merged.c }, s: { ...merged.s } };
  for (const k of coachKeysOf(row)) delete (next.c as Record<string, unknown>)[k];
  if (row === "medical" && next.sensitive) {
    const { coachAccess: _a, coachNotes: _n, ...rest } = next.sensitive;
    void _a; void _n;
    next.sensitive = rest;
  }
  await savePair(id, next);
  if (r) await log("pair_cv_updated", id, r.changed.length ? `Changed: ${r.changed.join(", ")}` : "No changes");
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, r?.skippedDetail ? "pair_cv_nodetail" : "pair_cv", `pair-${row}`));
}

async function currentCoach(m: NonNullable<Awaited<ReturnType<typeof getMatch>>>, cv: NonNullable<Awaited<ReturnType<typeof getCv>>>, edits: Edits) {
  const b = await getBooking(m.booking_id);
  if (!b) throw new Error("booking missing");
  const v = await buildPairView({ ...m, pair: edits }, b, cv, false);
  return { c: v.result.c, sens: edits.sensitive };
}

export async function resetPairRowAction(formData: FormData): Promise<void> {
  const { id, row, m } = await load(formData);
  const next: Edits = { ...m.pair, s: { ...m.pair.s }, c: { ...m.pair.c }, set: { ...m.pair.set } };
  for (const k of studentKeysOf(row)) delete (next.s as Record<string, unknown>)[k];
  for (const k of coachKeysOf(row)) delete (next.c as Record<string, unknown>)[k];
  delete next.set[row];
  if (row === "medical") delete next.sensitive;
  await savePair(id, next);
  await log("pair_row_reset", id, `Row: ${ROW_TITLE[row]}`);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, "pair_reset", `pair-${row}`));
}

/** Sets a row's status by hand. Moving a Not met row to Met or Not needed needs a one-line reason. */
export async function setPairStatusAction(formData: FormData): Promise<void> {
  const { id, row, m } = await load(formData);
  const want = str(formData, "status", 12);
  const reason = str(formData, "reason", 200);
  const next: Edits = { ...m.pair, set: { ...m.pair.set } };
  if (want === "auto") {
    delete next.set[row];
    if (row === "medical" && next.sensitive) next.sensitive = { ...next.sensitive, status: undefined };
  } else {
    if (!(STATUSES as string[]).includes(want)) redirect(back(formData, id, "missing", `pair-${row}`));
    const status = want as Status;
    const [b, cv] = await Promise.all([getBooking(m.booking_id), m.cv_id ? getCv(m.cv_id) : Promise.resolve(null)]);
    if (!b) redirect(back(formData, id, "missing", `pair-${row}`));
    const auto = (await buildPairView({ ...m, pair: { ...m.pair, set: { ...m.pair.set, [row]: undefined } } }, b, cv, false)).result.rows.find((r) => r.id === row)?.auto;
    if (auto === "not_met" && (status === "met" || status === "not_needed") && !reason) {
      redirect(back(formData, id, "pair_need_reason", `pair-${row}`));
    }
    if (row === "medical") next.sensitive = { ...(m.pair.sensitive ?? {}), status };
    else next.set[row] = { status, reason };
  }
  await savePair(id, next);
  await log("pair_status_set", id, `Row: ${ROW_TITLE[row]}`);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, "pair_status", `pair-${row}`));
}

/** Matthew's recorded override for red sport, level or age rows. It covers the rows that are red now, for this club or coach only. */
export async function setPairOverrideAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const m = await getMatch(id);
  if (!m) redirect(back(formData, id, "missing"));
  if (m.status !== "draft" && m.status !== "matched") redirect(back(formData, id, "closed"));
  const reason = str(formData, "reason", 200);
  if (!reason) redirect(back(formData, id, "pair_need_reason", "pair-override"));
  const [b, cv] = await Promise.all([getBooking(m.booking_id), m.cv_id ? getCv(m.cv_id) : Promise.resolve(null)]);
  if (!b) redirect(back(formData, id, "missing"));
  const v = await buildPairView({ ...m, pair: { ...m.pair, override: undefined } }, b, cv, false);
  const reds = v.result.rows.filter((r) => BLOCKING.includes(r.id) && r.status === "not_met").map((r) => r.id);
  if (!reds.length) redirect(back(formData, id, "pair_nothing", "pair"));
  await savePair(id, { ...m.pair, override: { reason, rows: reds, cv: m.cv_id, at: new Date().toISOString() } });
  await log("pair_override_set", id, `Rows: ${reds.map((r) => ROW_TITLE[r]).join(", ")}`);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, "pair_override", "pair"));
}

export async function clearPairOverrideAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const m = await getMatch(id);
  if (!m) redirect(back(formData, id, "missing"));
  const { override: _o, ...rest } = m.pair;
  void _o;
  await savePair(id, rest as Edits);
  await log("pair_override_cleared", id);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, "pair_override_gone", "pair"));
}
