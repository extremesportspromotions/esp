import "server-only";
import { query, transaction } from "@/lib/db";
import { MATCH_FEE_PRICES } from "@/lib/matchFees";
import { sports } from "@/data/sports";

/** Card 1, Section 1: Booking Inbox data. All SQL is parameterised. Nothing here sends anything. */

export type PaymentStatus = "pending" | "paid" | "quoted" | "awaiting_link" | "refunded";
export type BookingStatus = "new" | "in_progress" | "matched" | "complete";
export type BookingKind = "individual" | "group" | "corporate";
export type BookingSource = "directory" | "enquiry_form" | "manual" | "stripe_only";

export const STATUS_LABEL: Record<BookingStatus, string> = {
  new: "New",
  in_progress: "In progress",
  matched: "Matched",
  complete: "Complete",
};
export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: "Not paid yet",
  paid: "Paid",
  quoted: "Quote needed",
  awaiting_link: "Send payment link",
  refunded: "Refunded",
};
export const SOURCE_LABEL: Record<BookingSource, string> = {
  directory: "Bookings page",
  enquiry_form: "Enquiry form",
  manual: "Added by hand",
  stripe_only: "Stripe only",
};
export const KIND_LABEL: Record<BookingKind, string> = { individual: "One person", group: "Group", corporate: "Company" };

export const BOOKING_STATUSES = Object.keys(STATUS_LABEL) as BookingStatus[];

/** Sports HQ accepts (the public list, which already includes BMX). */
export const HQ_SPORTS = sports.map((s) => ({ id: s.id, label: s.mapLabel ?? s.name }));
export const sportLabel = (id: string) => HQ_SPORTS.find((s) => s.id === id)?.label ?? "";

export type BookingInput = {
  ref: string;
  source: BookingSource;
  kind: BookingKind;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  sportId: string;
  feeKey: string;
  groupSize: number | null;
  organisation: string;
  bookerType: string;
  days: string;
  preferredDates: string;
  locationText: string;
  travel: string;
  level: string;
  notes: string;
  ageBand: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  paymentStatus: PaymentStatus;
  raw: Record<string, string>;
  isTest: boolean;
};

/** Creates the booking once per ref (a repeat of the same ref changes nothing). Returns the new id, or null. */
export async function insertBooking(b: BookingInput): Promise<string | null> {
  const fee = MATCH_FEE_PRICES[b.feeKey];
  const rows = await query<{ id: string }>(
    `INSERT INTO hq_c1_bookings (
       ref, source, kind, customer_name, customer_email, customer_phone, sport_id, sport_label,
       fee_key, fee_label, fee_pence, group_size, organisation, booker_type, days, preferred_dates,
       location_text, travel, level, notes, age_band, under_18, guardian_name, guardian_phone, guardian_email,
       payment_status, raw_enquiry, is_test, paid_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,
             CASE WHEN $26 = 'paid' THEN now() END)
     ON CONFLICT (ref) DO NOTHING RETURNING id`,
    [
      b.ref, b.source, b.kind, b.customerName, b.customerEmail, b.customerPhone, b.sportId, sportLabel(b.sportId),
      fee ? b.feeKey : "", fee?.name ?? (b.paymentStatus === "quoted" ? "Quoted on request" : ""), fee?.pence ?? null,
      b.groupSize, b.organisation, b.bookerType, b.days, b.preferredDates, b.locationText, b.travel, b.level,
      b.notes, b.ageBand, b.ageBand === "under-18", b.guardianName, b.guardianPhone, b.guardianEmail,
      b.paymentStatus, JSON.stringify(b.raw), b.isTest,
    ],
  );
  return rows[0]?.id ?? null;
}

/** Saves a Stripe Checkout session against the form's ref (from /api/checkout). */
export async function savePaymentSession(ref: string, sessionId: string, feeKey: string, pence: number): Promise<void> {
  await query(
    `INSERT INTO hq_c1_booking_payments (stripe_session_id, ref, fee_key, amount_pence)
     VALUES ($1, $2, $3, $4) ON CONFLICT (stripe_session_id) DO NOTHING`,
    [sessionId, ref, feeKey, pence],
  );
}

export type BookingRow = {
  id: string;
  ref: string;
  created_at: Date;
  updated_at: Date;
  source: BookingSource;
  kind: BookingKind;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  sport_id: string;
  sport_label: string;
  fee_key: string;
  fee_label: string;
  fee_pence: number | null;
  group_size: number | null;
  organisation: string;
  booker_type: string;
  days: string;
  preferred_dates: string;
  location_text: string;
  travel: string;
  level: string;
  notes: string;
  age_band: string;
  under_18: boolean;
  guardian_name: string;
  guardian_phone: string;
  guardian_email: string;
  payment_status: PaymentStatus;
  paid_at: Date | null;
  status: BookingStatus;
  status_changed_at: Date;
  first_viewed_at: Date | null;
  raw_enquiry: Record<string, string>;
  is_test: boolean;
  retain_until: Date;
  has_session: boolean;
  open_match: "draft" | "matched" | null; // Organiser work on this booking, if any
};

export type InboxFilter = "all" | "today" | "unpaid" | "action" | "due";
export const FILTERS: { id: InboxFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "unpaid", label: "Unpaid" },
  { id: "action", label: "Needs action" },
  { id: "due", label: "Due for deletion" },
];

// One definition of each filter, used for both the list and the counts so they always match.
const WHERE: Record<InboxFilter, string> = {
  all: "b.anonymised_at IS NULL",
  today: "b.anonymised_at IS NULL AND (b.created_at AT TIME ZONE 'Europe/London')::date = (now() AT TIME ZONE 'Europe/London')::date",
  unpaid: "b.anonymised_at IS NULL AND b.payment_status IN ('pending','awaiting_link','quoted')",
  action: `b.anonymised_at IS NULL AND (b.status = 'new'
             OR (b.payment_status = 'paid' AND b.status IN ('new','in_progress'))
             OR (b.status = 'in_progress' AND b.updated_at < now() - interval '24 hours'))`,
  due: "b.retain_until < now()",
};

const COLS = `b.*, EXISTS (SELECT 1 FROM hq_c1_booking_payments p WHERE p.ref = b.ref) AS has_session,
  (SELECT m.status FROM hq_c1_matches m WHERE m.booking_id = b.id AND m.status IN ('draft','matched') LIMIT 1) AS open_match`;

export async function listBookings(f: InboxFilter, search: string, sport: string): Promise<BookingRow[]> {
  const params: unknown[] = [];
  let where = WHERE[f];
  if (search) {
    params.push(`%${search.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
    where += ` AND (b.customer_name ILIKE $${params.length} OR b.customer_email ILIKE $${params.length} OR b.organisation ILIKE $${params.length})`;
  }
  if (sport) {
    params.push(sport);
    where += ` AND b.sport_id = $${params.length}`;
  }
  return query<BookingRow>(`SELECT ${COLS} FROM hq_c1_bookings b WHERE ${where} ORDER BY b.created_at DESC LIMIT 200`, params);
}

export async function filterCounts(): Promise<Record<InboxFilter, number> & { unseen: number }> {
  const [r] = await query<Record<InboxFilter | "unseen", number>>(
    `SELECT ${FILTERS.map((x) => `count(*) FILTER (WHERE ${WHERE[x.id]})::int AS "${x.id}"`).join(", ")},
            count(*) FILTER (WHERE b.first_viewed_at IS NULL AND b.anonymised_at IS NULL)::int AS unseen
       FROM hq_c1_bookings b`,
  );
  return r;
}

export async function unseenCount(): Promise<number> {
  const [r] = await query<{ n: number }>(
    "SELECT count(*)::int AS n FROM hq_c1_bookings WHERE first_viewed_at IS NULL AND anonymised_at IS NULL",
  );
  return r.n;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID_RE.test(s);

export async function getBooking(id: string): Promise<BookingRow | null> {
  if (!isUuid(id)) return null;
  const [row] = await query<BookingRow>(`SELECT ${COLS} FROM hq_c1_bookings b WHERE b.id = $1`, [id]);
  return row ?? null;
}

/** First open clears the "new" highlight. Returns true the first time. */
export async function markViewed(id: string): Promise<boolean> {
  const rows = await query("UPDATE hq_c1_bookings SET first_viewed_at = now() WHERE id = $1 AND first_viewed_at IS NULL RETURNING id", [id]);
  return rows.length === 1;
}

export async function setStatus(id: string, status: BookingStatus): Promise<BookingStatus | null> {
  const [row] = await query<{ old: BookingStatus }>(
    `UPDATE hq_c1_bookings n SET status = $2, status_changed_at = now(), updated_at = now(),
            first_viewed_at = COALESCE(n.first_viewed_at, now())
       FROM hq_c1_bookings o WHERE n.id = o.id AND n.id = $1 AND o.status <> $2 RETURNING o.status AS old`,
    [id, status],
  );
  return row?.old ?? null;
}

export type NoteRow = { id: string; at: Date; text: string };

export async function listNotes(bookingId: string): Promise<NoteRow[]> {
  return query<NoteRow>("SELECT id, at, text FROM hq_c1_booking_notes WHERE booking_id = $1 ORDER BY at DESC", [bookingId]);
}

/** Notes are append-only. Adding one counts as contact, so it pushes back the retention date. */
export async function addNote(bookingId: string, text: string): Promise<void> {
  await transaction(async (c) => {
    await c.query("INSERT INTO hq_c1_booking_notes (booking_id, text) VALUES ($1, $2)", [bookingId, text]);
    await c.query(
      `UPDATE hq_c1_bookings SET updated_at = now(), last_contact_at = now(),
              retain_until = GREATEST(retain_until, now() + interval '12 months') WHERE id = $1`,
      [bookingId],
    );
  });
}

export type PaymentCheck = { checked: number; nowPaid: number; problem: string | null };

/**
 * Looks up the 20 newest unpaid bookings that have a Stripe session, using the existing STRIPE_SECRET_KEY
 * (read only: GET /v1/checkout/sessions/:id). Marks a booking paid when Stripe says it is. Never writes to Stripe.
 */
export async function refreshPayments(auto = false): Promise<PaymentCheck> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return { checked: 0, nowPaid: 0, problem: "no_key" };
  const rows = await query<{ stripe_session_id: string; ref: string }>(
    `SELECT p.stripe_session_id, p.ref FROM hq_c1_booking_payments p
       JOIN hq_c1_bookings b ON b.ref = p.ref
      WHERE b.payment_status = 'pending' AND p.paid_at IS NULL
        AND ($1::boolean = false OR p.checked_at IS NULL OR p.checked_at < now() - interval '2 minutes')
      ORDER BY p.created_at DESC LIMIT 20`,
    [auto],
  );
  let nowPaid = 0;
  let problem: string | null = null;
  for (const r of rows) {
    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(r.stripe_session_id)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    }).catch(() => null);
    if (!res) {
      problem = "network";
      break;
    }
    if (res.status === 401 || res.status === 403) {
      problem = "no_permission";
      break;
    }
    const data = (await res.json().catch(() => null)) as {
      payment_status?: string;
      status?: string;
      metadata?: { ref?: string };
      created?: number;
    } | null;
    if (!res.ok || !data) continue;
    const paid = data.payment_status === "paid" && (!data.metadata?.ref || data.metadata.ref === r.ref);
    await query(
      "UPDATE hq_c1_booking_payments SET checked_at = now(), stripe_status = $2, paid_at = CASE WHEN $3 THEN now() ELSE paid_at END WHERE stripe_session_id = $1",
      [r.stripe_session_id, data.status === "expired" ? "expired" : (data.payment_status ?? ""), paid],
    );
    if (paid) {
      const upd = await query(
        "UPDATE hq_c1_bookings SET payment_status = 'paid', paid_at = now(), updated_at = now() WHERE ref = $1 AND payment_status = 'pending' RETURNING id",
        [r.ref],
      );
      nowPaid += upd.length;
    }
  }
  return { checked: rows.length, nowPaid, problem };
}

/** The monthly "due for deletion" list. HQ never deletes anything by itself; Matthew approves each one. */
export async function dueForDeletion(): Promise<BookingRow[]> {
  return query<BookingRow>(`SELECT ${COLS} FROM hq_c1_bookings b WHERE ${WHERE.due} ORDER BY b.retain_until ASC LIMIT 500`);
}
