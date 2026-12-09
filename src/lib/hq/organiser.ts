import "server-only";
import { withoutHealthLines } from "@/lib/hq/healthText";
import { query, transaction } from "@/lib/db";
import { isUuid, setStatus, type BookingKind, type BookingStatus, type PaymentStatus } from "@/lib/hq/bookings";
import { geocode, markUsed, type CvKind, type CvTag, type Insurance, type Vetting } from "@/lib/hq/cvbank";
import { cleanEdits, type Edits } from "@/lib/hq/pair";

/**
 * Card 1, Section 3: Organiser. Links a Booking Inbox entry to CV Bank clubs and coaches.
 * All SQL is parameterised. Nothing here sends anything: no email, no Telegram, no Stripe.
 *
 * Do Not Use entries are never suggested and can never be shortlisted, chosen or matched.
 * Leads that are not vetted yet only appear when Matthew asks for them.
 * Retention: a match belongs to its booking (12 months after last contact). Deleting a booking removes
 * its matches. Nothing is ever deleted automatically.
 */

export type MatchStatus = "draft" | "matched" | "complete" | "cancelled";
export type Reply = "shortlisted" | "asked" | "yes" | "no";

export const MATCH_STATUS_LABEL: Record<MatchStatus, string> = {
  draft: "Draft in progress",
  matched: "Matched",
  complete: "Complete",
  cancelled: "Cancelled",
};
export const REPLY_LABEL: Record<Reply, string> = {
  shortlisted: "Shortlisted",
  asked: "Asked",
  yes: "Said yes",
  no: "Said no",
};
export const REPLIES = Object.keys(REPLY_LABEL) as Reply[];

/** The saved progress. A snapshot of the booking that Matthew can edit without changing the booking. */
export type MatchForm = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  under18: boolean;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  groupSize: string;
  organisation: string;
  dates: string;
  location: string;
  level: string;
  specialRequirements: string;
  notes: string; // private, never put in a template
};

/** Field names for the activity log ("what changed"), never their values. */
export const FORM_LABEL: Record<keyof MatchForm, string> = {
  customerName: "customer name",
  customerEmail: "customer email",
  customerPhone: "customer phone",
  under18: "under 18",
  guardianName: "guardian name",
  guardianEmail: "guardian email",
  guardianPhone: "guardian phone",
  groupSize: "group size",
  organisation: "organisation",
  dates: "dates",
  location: "location",
  level: "level",
  specialRequirements: "special requirements",
  notes: "private notes",
};

const LIMITS: Record<keyof MatchForm, number> = {
  customerName: 100,
  customerEmail: 254,
  customerPhone: 40,
  under18: 5,
  guardianName: 100,
  guardianEmail: 254,
  guardianPhone: 40,
  groupSize: 3,
  organisation: 120,
  dates: 200,
  location: 120,
  level: 60,
  specialRequirements: 1000,
  notes: 2000,
};

/** Accepts only the known fields, trimmed to their limits. */
export function cleanForm(raw: unknown): MatchForm {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (k: keyof MatchForm) => (typeof r[k] === "string" ? (r[k] as string).slice(0, LIMITS[k]) : "");
  return {
    customerName: s("customerName"),
    customerEmail: s("customerEmail"),
    customerPhone: s("customerPhone"),
    under18: r.under18 === true,
    guardianName: s("guardianName"),
    guardianEmail: s("guardianEmail"),
    guardianPhone: s("guardianPhone"),
    groupSize: s("groupSize").replace(/[^0-9]/g, ""),
    organisation: s("organisation"),
    dates: s("dates"),
    location: s("location"),
    level: s("level"),
    specialRequirements: s("specialRequirements"),
    notes: s("notes"),
  };
}

// Cautions taken from the public sports list wording.
const SPORT_CAUTION: Record<string, string> = {
  "base-jumping": "BASE: only after the required skydiving qualifications. Not a beginner booking.",
  "wingsuit-flying": "Wingsuit: experienced skydivers only.",
};

type BookingForForm = {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  under_18: boolean;
  guardian_name: string;
  guardian_email: string;
  guardian_phone: string;
  group_size: number | null;
  organisation: string;
  preferred_dates: string;
  days: string;
  location_text: string;
  level: string;
  notes: string;
  sport_id: string;
};

export function formFromBooking(b: BookingForForm): MatchForm {
  // The under-18 wording is added by the templates themselves, so it is not repeated here.
  // Stage 4.1: the health text ("Injuries or conditions: ...") is left out. The goal and sport cautions stay.
  const needs = [withoutHealthLines(b.notes), SPORT_CAUTION[b.sport_id]].filter(Boolean);
  return cleanForm({
    customerName: b.customer_name,
    customerEmail: b.customer_email,
    customerPhone: b.customer_phone,
    under18: b.under_18,
    guardianName: b.guardian_name,
    guardianEmail: b.guardian_email,
    guardianPhone: b.guardian_phone,
    groupSize: b.group_size ? String(b.group_size) : "",
    organisation: b.organisation,
    dates: b.preferred_dates || (b.days ? `${b.days} day(s), dates to agree` : ""),
    location: b.location_text,
    level: b.level,
    specialRequirements: needs.join("\n"),
    notes: "",
  });
}

// ---------- Reads ----------

export type MatchRow = {
  id: string;
  booking_id: string;
  cv_id: string | null;
  status: MatchStatus;
  form: MatchForm;
  /** Stage 5C: the matching window's edits, kept inside the same form JSON but never sent to the match form's browser code. */
  pair: Edits;
  created_at: Date;
  updated_at: Date;
  intro_generated_at: Date | null;
  matched_at: Date | null;
  completed_at: Date | null;
  cancelled_at: Date | null;
  completion_note: string;
  is_test: boolean;
  // from the booking
  b_status: BookingStatus;
  b_kind: BookingKind;
  sport_id: string;
  sport_label: string;
  fee_label: string;
  fee_pence: number | null;
  payment_status: PaymentStatus;
  b_is_test: boolean;
  // the chosen entry (null if none, or deleted since)
  c_name: string | null;
  c_kind: CvKind | null;
  c_contact_person: string | null;
  c_town: string | null;
  c_email: string | null;
  c_phone: string | null;
  c_website: string | null;
  c_tags: CvTag[] | null;
};

const MATCH_COLS = `m.*, b.status AS b_status, b.kind AS b_kind, b.sport_id, b.sport_label, b.fee_label, b.fee_pence,
  b.payment_status, b.is_test AS b_is_test, c.name AS c_name, c.kind AS c_kind, c.contact_person AS c_contact_person,
  c.town AS c_town, c.email AS c_email, c.phone AS c_phone, c.website AS c_website, c.tags AS c_tags`;
const MATCH_FROM = `hq_c1_matches m JOIN hq_c1_bookings b ON b.id = m.booking_id LEFT JOIN hq_c1_cvs c ON c.id = m.cv_id`;

export async function getMatch(id: string): Promise<MatchRow | null> {
  if (!isUuid(id)) return null;
  const [r] = await query<MatchRow>(`SELECT ${MATCH_COLS} FROM ${MATCH_FROM} WHERE m.id = $1`, [id]);
  return r ? { ...r, form: cleanForm(r.form), pair: cleanEdits((r.form as Record<string, unknown> | null)?.pair) } : null;
}

export type OpenMatch = {
  id: string;
  status: MatchStatus;
  updated_at: Date;
  customer: string;
  sport_label: string;
  club: string | null;
  shortlisted: number;
  is_test: boolean;
};

/** Paused or matched work, newest first ("Resume"). */
export async function listOpenMatches(): Promise<OpenMatch[]> {
  return query<OpenMatch>(
    `SELECT m.id, m.status, m.updated_at, m.form->>'customerName' AS customer, b.sport_label, c.name AS club,
            (SELECT count(*)::int FROM hq_c1_match_shortlist s WHERE s.match_id = m.id) AS shortlisted, m.is_test
       FROM ${MATCH_FROM} WHERE m.status IN ('draft','matched') ORDER BY m.updated_at DESC LIMIT 100`,
  );
}

export type PickBooking = {
  id: string;
  customer_name: string;
  sport_label: string;
  kind: BookingKind;
  group_size: number | null;
  location_text: string;
  preferred_dates: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  under_18: boolean;
  is_test: boolean;
  created_at: Date;
};

/** Open bookings (not complete) that have no open match yet. */
export async function bookingsToMatch(): Promise<PickBooking[]> {
  return query<PickBooking>(
    `SELECT b.id, b.customer_name, b.sport_label, b.kind, b.group_size, b.location_text, b.preferred_dates, b.status,
            b.payment_status, b.under_18, b.is_test, b.created_at
       FROM hq_c1_bookings b
      WHERE b.anonymised_at IS NULL AND b.status <> 'complete'
        AND NOT EXISTS (SELECT 1 FROM hq_c1_matches m WHERE m.booking_id = b.id AND m.status IN ('draft','matched'))
      ORDER BY b.created_at DESC LIMIT 100`,
  );
}

/** The open match for a booking, if any (for the booking page). */
export async function openMatchFor(bookingId: string): Promise<{ id: string; status: MatchStatus } | null> {
  const [r] = await query<{ id: string; status: MatchStatus }>(
    "SELECT id, status FROM hq_c1_matches WHERE booking_id = $1 AND status IN ('draft','matched') LIMIT 1",
    [bookingId],
  );
  return r ?? null;
}

export type ShortRow = {
  cv_id: string;
  reply: Reply;
  added_at: Date;
  name: string;
  kind: CvKind;
  sport_ids: string[];
  town: string;
  region: string;
  tags: CvTag[];
  vetting: Vetting;
  group_capacity: number | null;
  insurance_status: Insurance;
  insurance_expiry: Date | null;
  agreed_to_matching: boolean | null;
  email: string;
  phone: string;
};

export async function listShortlist(matchId: string): Promise<ShortRow[]> {
  return query<ShortRow>(
    `SELECT s.cv_id, s.reply, s.added_at, c.name, c.kind, c.sport_ids, c.town, c.region, c.tags, c.vetting, c.group_capacity,
            c.insurance_status, c.insurance_expiry, c.agreed_to_matching, c.email, c.phone
       FROM hq_c1_match_shortlist s JOIN hq_c1_cvs c ON c.id = s.cv_id
      WHERE s.match_id = $1 ORDER BY s.added_at`,
    [matchId],
  );
}

// ---------- Find clubs (pre-filtered by the booking's sport and location) ----------

export type FindFilters = {
  sport: string; // "" = any sport
  loc: string;
  miles: number | null;
  leads: boolean; // include leads not vetted yet
  groupSize: number | null;
  matchId: string;
};

export type FindRow = {
  id: string;
  name: string;
  kind: CvKind;
  sport_ids: string[];
  town: string;
  region: string;
  tags: CvTag[];
  vetting: Vetting;
  group_capacity: number | null;
  insurance_status: Insurance;
  insurance_expiry: Date | null;
  agreed_to_matching: boolean | null;
  times_used: number;
  miles: number | null;
  cap_ok: boolean | null;
  shortlisted: boolean;
};

export type FindResult = { rows: FindRow[]; hiddenDnu: number; hiddenLeads: number; placed: boolean };

const like = (s: string) => `%${s.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

export async function findClubs(f: FindFilters): Promise<FindResult> {
  const geo = f.loc ? await geocode(f.loc) : null;
  // Builds the shared filter (sport, and distance when a limit is set) into the given parameter list.
  const build = (params: unknown[], withDistance: boolean) => {
    const p = (v: unknown) => (params.push(v), `$${params.length}`);
    const where: string[] = ["true"];
    if (f.sport) where.push(`${p(f.sport)} = ANY (c.sport_ids)`);
    let dist = "NULL::double precision";
    if (geo && (withDistance || f.miles)) {
      const a = p(geo.lat);
      const b = p(geo.lng);
      dist = `(CASE WHEN c.lat IS NULL THEN NULL ELSE 3958.8 * 2 * asin(sqrt(power(sin(radians(c.lat - ${a}) / 2), 2) + cos(radians(${a})) * cos(radians(c.lat)) * power(sin(radians(c.lng - ${b}) / 2), 2))) END)`;
      if (f.miles) where.push(`c.lat IS NOT NULL AND ${dist} <= ${p(f.miles)}`);
    }
    return { where: where.join(" AND "), dist, p };
  };
  const dnu = "('do_not_use' = ANY (c.tags))";

  const cp: unknown[] = [];
  const cb = build(cp, false);
  const [counts] = await query<{ dnu: number; leads: number }>(
    `SELECT count(*) FILTER (WHERE ${dnu})::int AS dnu,
            count(*) FILTER (WHERE NOT ${dnu} AND c.vetting = 'unvetted_lead')::int AS leads
       FROM hq_c1_cvs c WHERE ${cb.where}`,
    cp,
  );

  const params: unknown[] = [];
  const { where, dist, p } = build(params, true);
  const size = p(f.groupSize);
  const match = p(f.matchId);
  const textNear = f.loc && !geo ? `(c.town ILIKE ${p(like(f.loc))} OR c.region ILIKE ${p(like(f.loc))}) DESC,` : "";
  const rows = await query<FindRow>(
    `SELECT c.id, c.name, c.kind, c.sport_ids, c.town, c.region, c.tags, c.vetting, c.group_capacity, c.insurance_status,
            c.insurance_expiry, c.agreed_to_matching, c.times_used, ${dist} AS miles,
            CASE WHEN ${size}::int IS NULL OR c.group_capacity IS NULL THEN NULL ELSE c.group_capacity >= ${size}::int END AS cap_ok,
            EXISTS (SELECT 1 FROM hq_c1_match_shortlist s WHERE s.match_id = ${match}::uuid AND s.cv_id = c.id) AS shortlisted
       FROM hq_c1_cvs c
      WHERE ${where} AND NOT ${dnu} AND ${f.leads ? "true" : "c.vetting = 'vetted_cv'"}
      ORDER BY (c.vetting = 'vetted_cv') DESC,
               (('preferred' = ANY (c.tags))::int + ('verified' = ANY (c.tags))::int + ('available' = ANY (c.tags))::int) DESC,
               (CASE WHEN ${size}::int IS NULL OR c.group_capacity IS NULL THEN 1 WHEN c.group_capacity >= ${size}::int THEN 2 ELSE 0 END) DESC,
               ${textNear}
               ${geo ? `${dist} ASC NULLS LAST,` : ""} lower(c.name)
      LIMIT 50`,
    params,
  );
  return { rows, hiddenDnu: counts.dnu, hiddenLeads: f.leads ? 0 : counts.leads, placed: Boolean(geo) };
}

// ---------- Writes ----------

/** Opens the booking's match, or returns the one already open. Moves a New booking to In progress. */
export async function startMatch(bookingId: string): Promise<{ id: string; created: boolean; oldStatus: BookingStatus | null } | null> {
  if (!isUuid(bookingId)) return null;
  const [b] = await query<BookingForForm & { id: string; status: BookingStatus; is_test: boolean }>(
    "SELECT * FROM hq_c1_bookings WHERE id = $1 AND anonymised_at IS NULL",
    [bookingId],
  );
  if (!b) return null;
  const existing = await openMatchFor(b.id);
  if (existing) return { id: existing.id, created: false, oldStatus: null };
  const rows = await query<{ id: string }>(
    `INSERT INTO hq_c1_matches (booking_id, form, is_test) VALUES ($1, $2, $3)
     ON CONFLICT (booking_id) WHERE status IN ('draft','matched') DO NOTHING RETURNING id`,
    [b.id, JSON.stringify(formFromBooking(b)), b.is_test],
  );
  if (!rows[0]) {
    const again = await openMatchFor(b.id);
    return again ? { id: again.id, created: false, oldStatus: null } : null;
  }
  const oldStatus = b.status === "new" ? await setStatus(b.id, "in_progress") : null;
  return { id: rows[0].id, created: true, oldStatus };
}

/** Saves progress. Returns the names (never values) of the fields that changed, or null if not editable. */
export async function saveForm(id: string, next: MatchForm): Promise<string[] | null> {
  const m = await getMatch(id);
  if (!m || m.status === "complete" || m.status === "cancelled") return null;
  const changed = (Object.keys(FORM_LABEL) as (keyof MatchForm)[]).filter((k) => m.form[k] !== next[k]).map((k) => FORM_LABEL[k]);
  if (changed.length) {
    // Stage 5C: the matching window's "pair" block sits beside the form fields and must survive a form save.
    await query(
      "UPDATE hq_c1_matches SET form = $2::jsonb || CASE WHEN form ? 'pair' THEN jsonb_build_object('pair', form -> 'pair') ELSE '{}'::jsonb END, updated_at = now() WHERE id = $1",
      [id, JSON.stringify(next)],
    );
  }
  return changed;
}

/** Stage 5C: saves the matching window's edits (inside the existing form JSON). Returns false if the match is closed. */
export async function savePair(id: string, edits: Edits): Promise<boolean> {
  const rows = await query(
    "UPDATE hq_c1_matches SET form = jsonb_set(coalesce(form, '{}'::jsonb), '{pair}', $2::jsonb, true), updated_at = now() WHERE id = $1 AND status IN ('draft', 'matched') RETURNING id",
    [id, JSON.stringify(cleanEdits(edits))],
  );
  return rows.length > 0;
}

export type ShortlistResult = "added" | "already" | "dnu" | "closed" | "missing";

export async function addToShortlist(matchId: string, cvId: string): Promise<ShortlistResult> {
  if (!isUuid(cvId)) return "missing";
  const m = await getMatch(matchId);
  if (!m) return "missing";
  if (m.status !== "draft") return "closed";
  const [c] = await query<{ tags: CvTag[] }>("SELECT tags FROM hq_c1_cvs WHERE id = $1", [cvId]);
  if (!c) return "missing";
  if (c.tags.includes("do_not_use")) return "dnu";
  const rows = await query(
    "INSERT INTO hq_c1_match_shortlist (match_id, cv_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING cv_id",
    [matchId, cvId],
  );
  await query("UPDATE hq_c1_matches SET updated_at = now() WHERE id = $1", [matchId]);
  return rows.length ? "added" : "already";
}

export async function removeFromShortlist(matchId: string, cvId: string): Promise<boolean> {
  const m = await getMatch(matchId);
  if (!m || m.status !== "draft" || !isUuid(cvId)) return false;
  return transaction(async (c) => {
    const r = await c.query("DELETE FROM hq_c1_match_shortlist WHERE match_id = $1 AND cv_id = $2", [matchId, cvId]);
    if (!r.rowCount) return false;
    await c.query("UPDATE hq_c1_matches SET cv_id = CASE WHEN cv_id = $2 THEN NULL ELSE cv_id END, updated_at = now() WHERE id = $1", [
      matchId,
      cvId,
    ]);
    return true;
  });
}

export async function setReply(matchId: string, cvId: string, reply: Reply): Promise<Reply | null> {
  if (!isUuid(matchId) || !isUuid(cvId) || !REPLIES.includes(reply)) return null;
  const [r] = await query<{ old: Reply }>(
    `UPDATE hq_c1_match_shortlist n SET reply = $3 FROM hq_c1_match_shortlist o
      WHERE n.match_id = o.match_id AND n.cv_id = o.cv_id AND n.match_id = $1 AND n.cv_id = $2 AND o.reply <> $3
      RETURNING o.reply AS old`,
    [matchId, cvId, reply],
  );
  if (r) await query("UPDATE hq_c1_matches SET updated_at = now() WHERE id = $1", [matchId]);
  return r?.old ?? null;
}

export type ChooseResult = "chosen" | "dnu" | "not_shortlisted" | "closed" | "missing";

/** Picks the club or coach for this match. It must be on the shortlist and not Do Not Use. */
export async function chooseClub(matchId: string, cvId: string): Promise<ChooseResult> {
  const m = await getMatch(matchId);
  if (!m) return "missing";
  if (m.status !== "draft") return "closed";
  if (!isUuid(cvId)) return "missing";
  const [s] = await query<{ tags: CvTag[] }>(
    "SELECT c.tags FROM hq_c1_match_shortlist s JOIN hq_c1_cvs c ON c.id = s.cv_id WHERE s.match_id = $1 AND s.cv_id = $2",
    [matchId, cvId],
  );
  if (!s) return "not_shortlisted";
  if (s.tags.includes("do_not_use")) return "dnu";
  await query("UPDATE hq_c1_matches SET cv_id = $2, updated_at = now() WHERE id = $1", [matchId, cvId]);
  return "chosen";
}

export async function noteTemplateGenerated(id: string): Promise<void> {
  await query("UPDATE hq_c1_matches SET intro_generated_at = now(), updated_at = now() WHERE id = $1", [id]);
}

const BUMP_BOOKING = `UPDATE hq_c1_bookings SET last_contact_at = now(), updated_at = now(),
  retain_until = GREATEST(retain_until, now() + interval '12 months') WHERE id = $1`;

export type MarkResult = { ok: true; times: number | null; old: BookingStatus | null } | { ok: false; why: "no_club" | "dnu" | "closed" | "missing" };

/** Mark as matched: the chosen entry's use count goes up, the booking shows Matched. */
export async function markMatched(id: string): Promise<MarkResult> {
  const m = await getMatch(id);
  if (!m) return { ok: false, why: "missing" };
  if (m.status !== "draft") return { ok: false, why: "closed" };
  if (!m.cv_id || !m.c_name) return { ok: false, why: "no_club" };
  if ((m.c_tags ?? []).includes("do_not_use")) return { ok: false, why: "dnu" };
  const rows = await query("UPDATE hq_c1_matches SET status = 'matched', matched_at = now(), updated_at = now() WHERE id = $1 AND status = 'draft' RETURNING id", [id]);
  if (!rows.length) return { ok: false, why: "closed" };
  const times = await markUsed(m.cv_id);
  await query(BUMP_BOOKING, [m.booking_id]);
  const old = await setStatus(m.booking_id, "matched");
  return { ok: true, times, old };
}

export async function markComplete(id: string, note: string): Promise<{ old: BookingStatus | null } | null> {
  const m = await getMatch(id);
  if (!m || m.status !== "matched") return null;
  await query(
    "UPDATE hq_c1_matches SET status = 'complete', completed_at = now(), completion_note = $2, updated_at = now() WHERE id = $1",
    [id, note],
  );
  await query(BUMP_BOOKING, [m.booking_id]);
  return { old: await setStatus(m.booking_id, "complete") };
}

/** Matched back to draft (a mistake, or the club fell through). The use count is left as it was. */
export async function undoMatched(id: string): Promise<{ old: BookingStatus | null } | null> {
  const m = await getMatch(id);
  if (!m || m.status !== "matched") return null;
  await query("UPDATE hq_c1_matches SET status = 'draft', matched_at = NULL, updated_at = now() WHERE id = $1", [id]);
  return { old: m.b_status === "matched" ? await setStatus(m.booking_id, "in_progress") : null };
}

export async function cancelMatch(id: string): Promise<{ old: BookingStatus | null } | null> {
  const m = await getMatch(id);
  if (!m || (m.status !== "draft" && m.status !== "matched")) return null;
  await query("UPDATE hq_c1_matches SET status = 'cancelled', cancelled_at = now(), updated_at = now() WHERE id = $1", [id]);
  return { old: m.b_status === "matched" ? await setStatus(m.booking_id, "in_progress") : null };
}

// ---------- Completion log ----------

export type LogRow = {
  id: string;
  status: MatchStatus;
  matched_at: Date;
  completed_at: Date | null;
  completion_note: string;
  customer: string;
  sport_label: string;
  club: string | null;
  club_kind: CvKind | null;
  booking_id: string;
  is_test: boolean;
};

export type LogFilters = { from: string; to: string; sport: string };

/** Every match that was marked matched (and later complete), newest first. Dates are UK days. */
export async function completionLog(f: LogFilters, limit = 300): Promise<LogRow[]> {
  const params: unknown[] = [];
  const p = (v: unknown) => (params.push(v), `$${params.length}`);
  const where = ["m.status IN ('matched','complete')", "m.matched_at IS NOT NULL"];
  if (f.from) where.push(`(m.matched_at AT TIME ZONE 'Europe/London')::date >= ${p(f.from)}::date`);
  if (f.to) where.push(`(m.matched_at AT TIME ZONE 'Europe/London')::date <= ${p(f.to)}::date`);
  if (f.sport) where.push(`b.sport_id = ${p(f.sport)}`);
  return query<LogRow>(
    `SELECT m.id, m.status, m.matched_at, m.completed_at, m.completion_note, m.form->>'customerName' AS customer, b.sport_label,
            c.name AS club, c.kind AS club_kind, m.booking_id, m.is_test
       FROM ${MATCH_FROM} WHERE ${where.join(" AND ")} ORDER BY m.matched_at DESC LIMIT ${p(limit)}`,
    params,
  );
}

/** For the monthly list: how many matches go with each due booking. */
export async function matchCountsFor(bookingIds: string[]): Promise<Record<string, number>> {
  if (!bookingIds.length) return {};
  const rows = await query<{ booking_id: string; n: number }>(
    "SELECT booking_id, count(*)::int AS n FROM hq_c1_matches WHERE booking_id = ANY ($1::uuid[]) GROUP BY booking_id",
    [bookingIds],
  );
  return Object.fromEntries(rows.map((r) => [r.booking_id, r.n]));
}
