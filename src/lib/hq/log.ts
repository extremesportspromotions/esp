import "server-only";
import { dbConfigured, query } from "@/lib/db";

/**
 * HQ action log. Records sign-ins, sign-outs, failed attempts, and what was viewed or changed.
 * It never stores passphrases, tokens, contact details or email text, and the caller is only a short
 * one-way hash.
 *
 * With the database: one row per event in hq_action_log (append-only, permanent until Matthew approves
 * a deletion). Without it (Stage 1 fallback): a short in-memory list on this server instance plus one
 * JSON line in the Vercel runtime logs.
 */
export type HqAction =
  | "login_ok"
  | "login_fail"
  | "login_locked"
  | "logout"
  | "logout_all"
  | "booking_viewed"
  | "booking_status_changed"
  | "booking_note_added"
  | "booking_added"
  | "payments_refreshed"
  | "cv_added"
  | "cv_edited"
  | "cv_tag_changed"
  | "cv_note_added"
  | "cv_used_marked"
  | "cv_contact_copied"
  | "cv_file_opened"
  | "cv_review_kept"
  | "cv_deleted"
  | "cv_exported"
  | "cv_test_data_added"
  | "match_started"
  | "match_saved"
  | "match_shortlist_added"
  | "match_shortlist_removed"
  | "match_reply_changed"
  | "match_club_chosen"
  | "template_generated"
  | "template_copied"
  | "match_marked"
  | "match_completed"
  | "match_undone"
  | "match_cancelled"
  | "matches_exported"
  | "pair_row_saved"
  | "pair_row_reset"
  | "pair_status_set"
  | "pair_override_set"
  | "pair_override_cleared"
  | "pair_medical_saved"
  | "pair_cv_updated"
  | "health_details_cleared";

export type HqLogEntry = { at: string; action: HqAction; who: string; detail?: string | null };
export type LogExtra = { card?: string; entityType?: string; entityId?: string; detail?: string };

const g = globalThis as unknown as { __hqLog?: HqLogEntry[] };
const buffer = (g.__hqLog ??= []);
const MAX = 200;

export async function logAction(action: HqAction, who: string, extra: LogExtra = {}): Promise<void> {
  const at = new Date().toISOString();
  const detail = extra.detail ? extra.detail.slice(0, 200) : null;
  if (dbConfigured()) {
    try {
      await query(
        "INSERT INTO hq_action_log (action, card, entity_type, entity_id, detail, ip_hash) VALUES ($1, $2, $3, $4, $5, $6)",
        [action, extra.card ?? "core", extra.entityType ?? null, extra.entityId ?? null, detail, who],
      );
      return;
    } catch {
      // fall through to the memory list so the event is not lost silently
    }
  }
  buffer.unshift({ at, action, who, detail });
  if (buffer.length > MAX) buffer.length = MAX;
  console.log(JSON.stringify({ hq_action: action, at, who }));
}

export async function recentActions(limit = 200): Promise<HqLogEntry[]> {
  if (dbConfigured()) {
    const rows = await query<{ at: Date; action: HqAction; ip_hash: string; detail: string | null }>(
      "SELECT at, action, ip_hash, detail FROM hq_action_log ORDER BY at DESC, id DESC LIMIT $1",
      [limit],
    );
    return rows.map((r) => ({ at: r.at.toISOString(), action: r.action, who: r.ip_hash, detail: r.detail }));
  }
  return [...buffer];
}

export function logStorageNote(): string | null {
  return dbConfigured()
    ? null
    : "Temporary log: this list lives in the server's memory and in Vercel's short-lived logs. It is cleared when the server restarts. A permanent log starts once the database is connected.";
}
