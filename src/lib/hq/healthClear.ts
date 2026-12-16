import "server-only";
import { query, transaction } from "@/lib/db";
import { bookingDetailAvailable, isUuid } from "@/lib/hq/bookings";

/**
 * Stage 5F: "Clear health details", and the "Medical requirements" line on the monthly /hq/due list.
 * Nothing here deletes anything by itself. Health details are only emptied when the signed-in owner presses the
 * button and confirms. Nothing here sends anything, and the medical text is never written to the activity log.
 *
 * "Match complete" means an Organiser match for the booking with status 'complete'; its completed_at is the date.
 * If a booking has more than one completed match, the latest completed_at is used.
 * Due = that date plus 3 calendar months (Postgres "interval '3 months'"), reached.
 */

/** True if this match's pair.sensitive still holds the student's medical words. */
const SENSITIVE_HAS_TEXT = `coalesce(btrim(m.form -> 'pair' -> 'sensitive' ->> 'student'), '') <> ''`;

export type HealthState = {
  /** Migration 0005 columns exist. Without them there is no Medical requirements box to clear. */
  available: boolean;
  /** The booking holds Medical requirements text that has not been cleared. */
  bookingText: boolean;
  /** At least one of the booking's matches holds the student's medical words in pair.sensitive. */
  sensitiveText: boolean;
  clearedAt: Date | null;
};

export async function healthState(bookingId: string): Promise<HealthState> {
  const none: HealthState = { available: false, bookingText: false, sensitiveText: false, clearedAt: null };
  if (!isUuid(bookingId) || !(await bookingDetailAvailable())) return none;
  const [r] = await query<{ booking_text: boolean; sensitive_text: boolean; cleared_at: Date | null }>(
    `SELECT (coalesce(btrim(b.medical_requirements_text), '') <> '' AND b.medical_requirements_cleared_at IS NULL) AS booking_text,
            b.medical_requirements_cleared_at AS cleared_at,
            EXISTS (SELECT 1 FROM hq_c1_matches m WHERE m.booking_id = b.id AND ${SENSITIVE_HAS_TEXT}) AS sensitive_text
       FROM hq_c1_bookings b WHERE b.id = $1`,
    [bookingId],
  );
  if (!r) return { ...none, available: true };
  return { available: true, bookingText: r.booking_text, sensitiveText: r.sensitive_text, clearedAt: r.cleared_at };
}

export type ClearResult = { ok: true; matches: number } | { ok: false; why: "missing" | "nothing" | "unavailable" };

/**
 * Empties the booking's Medical requirements text and pair.sensitive on every match of the booking (draft, matched,
 * complete or cancelled), and writes medical_requirements_cleared_at. The consent record (yes/no and when) is kept,
 * as it holds no health details. One transaction: either all of it is cleared, or none.
 */
export async function clearHealthDetails(bookingId: string): Promise<ClearResult> {
  if (!isUuid(bookingId)) return { ok: false, why: "missing" };
  if (!(await bookingDetailAvailable())) return { ok: false, why: "unavailable" };
  return transaction(async (c) => {
    const b = await c.query<{ id: string }>("SELECT id FROM hq_c1_bookings WHERE id = $1 FOR UPDATE", [bookingId]);
    if (!b.rowCount) return { ok: false, why: "missing" } as const;
    const upd = await c.query(
      `UPDATE hq_c1_bookings SET medical_requirements_text = NULL, medical_requirements_cleared_at = now(), updated_at = now()
        WHERE id = $1 AND medical_requirements_cleared_at IS NULL
          AND (coalesce(btrim(medical_requirements_text), '') <> ''
               OR EXISTS (SELECT 1 FROM hq_c1_matches m WHERE m.booking_id = $1 AND ${SENSITIVE_HAS_TEXT}))`,
      [bookingId],
    );
    // Every match of this booking, whatever its status: pair.sensitive holds the student's words, the coach's
    // access answer and notes for this match, and the medical row's hand-set status.
    const ms = await c.query(
      `UPDATE hq_c1_matches m SET form = m.form #- '{pair,sensitive}'
        WHERE m.booking_id = $1 AND m.form -> 'pair' ? 'sensitive'`,
      [bookingId],
    );
    if (!upd.rowCount && !ms.rowCount) return { ok: false, why: "nothing" } as const;
    return { ok: true, matches: ms.rowCount ?? 0 } as const;
  });
}

export type MedicalDueRow = {
  id: string;
  customer_name: string;
  sport_label: string;
  is_test: boolean;
  completed_at: Date;
  due_at: Date;
};

/**
 * The "Medical requirements" line on /hq/due: bookings whose Medical requirements (on the booking, or the student's
 * words in a match's pair.sensitive) have not been cleared, and whose match has been complete for 3 months or more.
 * Read only.
 */
export async function medicalDueForClearing(): Promise<MedicalDueRow[]> {
  if (!(await bookingDetailAvailable())) return [];
  return query<MedicalDueRow>(
    `SELECT b.id, b.customer_name, b.sport_label, b.is_test, c.completed_at, c.completed_at + interval '3 months' AS due_at
       FROM hq_c1_bookings b
       JOIN LATERAL (SELECT max(m.completed_at) AS completed_at FROM hq_c1_matches m
                      WHERE m.booking_id = b.id AND m.status = 'complete' AND m.completed_at IS NOT NULL) c ON true
      WHERE b.anonymised_at IS NULL
        AND b.medical_requirements_cleared_at IS NULL
        AND (coalesce(btrim(b.medical_requirements_text), '') <> ''
             OR EXISTS (SELECT 1 FROM hq_c1_matches m WHERE m.booking_id = b.id AND ${SENSITIVE_HAS_TEXT}))
        AND c.completed_at + interval '3 months' <= now()
      ORDER BY c.completed_at ASC
      LIMIT 500`,
  );
}
