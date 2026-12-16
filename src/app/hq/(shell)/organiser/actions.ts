"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import { STATUS_LABEL, consentedMedical, getBooking, type BookingStatus } from "@/lib/hq/bookings";
import { logAction } from "@/lib/hq/log";
import {
  REPLIES,
  REPLY_LABEL,
  addToShortlist,
  cancelMatch,
  chooseClub,
  cleanForm,
  getMatch,
  markComplete,
  markMatched,
  noteTemplateGenerated,
  removeFromShortlist,
  saveForm,
  setReply,
  startMatch,
  undoMatched,
  type Reply,
} from "@/lib/hq/organiser";
import { pairBlockers } from "@/lib/hq/pairServer";
import { buildTemplates, sportWord, type Templates } from "@/lib/hq/templates";
import { sports } from "@/data/sports";

/** Organiser actions. Nothing here sends anything: no email, no Telegram, no Stripe. */

const str = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const log = async (action: Parameters<typeof logAction>[0], id: string, detail?: string) =>
  logAction(action, await callerHash(), { card: "c1", entityType: "match", entityId: id, detail });
const logBooking = async (bookingId: string, old: BookingStatus | null, now: BookingStatus) => {
  if (!old) return;
  await logAction("booking_status_changed", await callerHash(), {
    card: "c1",
    entityType: "booking",
    entityId: bookingId,
    detail: `${STATUS_LABEL[old]} → ${STATUS_LABEL[now]}`,
  });
};

/** Keeps the "Find clubs" search when coming back to the page. Only plain query characters are allowed. */
function back(f: FormData, id: string, flash: string, hash: string): string {
  const q = str(f, "q", 300);
  const keep = /^[A-Za-z0-9=&%+._~-]*$/.test(q) ? new URLSearchParams(q) : new URLSearchParams();
  keep.delete("saved");
  keep.set("saved", flash);
  return `/hq/organiser/${id}?${keep.toString()}#${hash}`;
}

export async function startMatchAction(formData: FormData): Promise<void> {
  await requireOwner();
  const bookingId = str(formData, "booking", 40);
  const r = await startMatch(bookingId);
  if (!r) redirect("/hq#s3-organiser");
  if (r.created) {
    await log("match_started", r.id);
    await logBooking(bookingId, r.oldStatus, "in_progress");
  }
  revalidatePath("/hq");
  redirect(`/hq/organiser/${r.id}`);
}

export type SaveResult = { ok: true; at: string } | { ok: false; error: string };

/**
 * Saves the match form (autosave and the Save button). Only the names of changed fields are logged.
 * Autosaves are logged at most once every 10 minutes per match; a Save press is always logged.
 */
export async function saveMatchAction(id: string, raw: unknown, pressed: boolean): Promise<SaveResult> {
  await requireOwner();
  const changed = await saveForm(id, cleanForm(raw));
  if (changed === null) return { ok: false, error: "This match is closed, so it can't be changed." };
  if (changed.length) {
    let recent = false;
    if (!pressed) {
      const rows = await query(
        "SELECT 1 FROM hq_action_log WHERE action = 'match_saved' AND entity_id = $1 AND at > now() - interval '10 minutes' LIMIT 1",
        [id],
      );
      recent = rows.length > 0;
    }
    if (!recent) await log("match_saved", id, `Changed: ${changed.join(", ")}`);
  }
  return { ok: true, at: new Date().toISOString() };
}

export type GenerateResult = { ok: true; templates: Templates } | { ok: false; error: string };

/** Saves the form, then builds the two emails as plain text. Nothing is sent. No email text is stored. */
export async function generateTemplatesAction(id: string, raw: unknown): Promise<GenerateResult> {
  await requireOwner();
  const form = cleanForm(raw);
  const m0 = await getMatch(id);
  if (!m0) return { ok: false, error: "This match no longer exists." };
  if (m0.status === "draft" || m0.status === "matched") {
    const changed = await saveForm(id, form);
    if (changed?.length) await log("match_saved", id, `Changed: ${changed.join(", ")}`);
  }
  const m = await getMatch(id);
  if (!m) return { ok: false, error: "This match no longer exists." };
  if (!m.cv_id || !m.c_name) return { ok: false, error: "Choose a club or coach from the shortlist first." };
  if ((m.c_tags ?? []).includes("do_not_use")) {
    return { ok: false, error: "The chosen club or coach is now marked Do Not Use. Choose another one." };
  }
  const f = m.form;
  // Stage 5D: the student's Medical requirements go into the CLUB email only, and only if they ticked consent.
  // Built here at generation time from the booking. It is not stored on the match and not in the customer email.
  const booking = await getBooking(m.booking_id);
  const consented = booking ? consentedMedical(booking) : "";
  const handEdited = m.pair?.sensitive?.student;
  const medicalRequirements = consented ? (handEdited !== undefined ? handEdited.trim() : consented) : "";
  const templates = buildTemplates({
    sport: sportWord(sports.find((s) => s.id === m.sport_id)?.name ?? m.sport_label),
    customerName: f.customerName,
    customerEmail: f.customerEmail,
    customerPhone: f.customerPhone,
    under18: f.under18,
    guardianName: f.guardianName,
    guardianEmail: f.guardianEmail,
    guardianPhone: f.guardianPhone,
    groupSize: f.groupSize,
    organisation: f.organisation,
    dates: f.dates,
    location: f.location,
    level: f.level,
    specialRequirements: f.specialRequirements,
    medicalRequirements,
    paid: m.payment_status === "paid",
    feePence: m.fee_pence,
    club: {
      kind: m.c_kind ?? "club",
      name: m.c_name,
      contactPerson: m.c_contact_person ?? "",
      town: m.c_town ?? "",
      email: m.c_email ?? "",
      phone: m.c_phone ?? "",
      website: m.c_website ?? "",
    },
  });
  await noteTemplateGenerated(id);
  await log("template_generated", id, templates.missing.length ? `${templates.missing.length} gap(s) flagged` : undefined);
  return { ok: true, templates };
}

/** Logs that an email was copied. The text itself is never stored or logged. */
export async function logTemplateCopiedAction(id: string, which: "customer" | "club", part: "to" | "subject" | "body"): Promise<void> {
  await requireOwner();
  if (!(await getMatch(id))) return;
  if (!["customer", "club"].includes(which) || !["to", "subject", "body"].includes(part)) return;
  await log("template_copied", id, `${which === "customer" ? "Customer" : "Club or coach"} email, ${part}`);
}

const SHORTLIST_FLASH = { added: "added", already: "already", dnu: "dnu", closed: "closed", missing: "missing" } as const;

export async function shortlistAddAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const cv = str(formData, "cv", 40);
  const r = await addToShortlist(id, cv);
  if (r === "missing" && !(await getMatch(id))) redirect("/hq#s3-organiser");
  if (r === "added") await log("match_shortlist_added", id);
  redirect(back(formData, id, SHORTLIST_FLASH[r], r === "added" ? "shortlist" : "find"));
}

export async function shortlistRemoveAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if (await removeFromShortlist(id, str(formData, "cv", 40))) await log("match_shortlist_removed", id);
  redirect(back(formData, id, "removed", "shortlist"));
}

export async function setReplyAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const reply = str(formData, "reply", 20) as Reply;
  if (!REPLIES.includes(reply)) redirect(back(formData, id, "missing", "shortlist"));
  const old = await setReply(id, str(formData, "cv", 40), reply);
  if (old) await log("match_reply_changed", id, `${REPLY_LABEL[old]} → ${REPLY_LABEL[reply]}`);
  redirect(back(formData, id, "reply", "shortlist"));
}

export async function chooseClubAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const r = await chooseClub(id, str(formData, "cv", 40));
  if (r === "chosen") await log("match_club_chosen", id);
  revalidatePath(`/hq/organiser/${id}`);
  redirect(back(formData, id, r === "chosen" ? "chosen" : r, r === "chosen" ? "form" : "shortlist"));
}

export async function markMatchedAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  // Stage 5C: a red sport, level or age row blocks Matched unless Matthew has recorded an override reason.
  if ((await pairBlockers(id)).length) redirect(back(formData, id, "m_pair", "pair"));
  const r = await markMatched(id);
  if (!r.ok) redirect(back(formData, id, `m_${r.why}`, "status"));
  const m = await getMatch(id);
  await log("match_marked", id, r.times != null ? `Club or coach now used ${r.times} time${r.times === 1 ? "" : "s"}` : undefined);
  if (m) await logBooking(m.booking_id, r.old, "matched");
  revalidatePath("/hq");
  redirect(back(formData, id, "matched", "status"));
}

export async function markCompleteAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const note = str(formData, "note", 2000);
  const r = await markComplete(id, note);
  if (!r) redirect(back(formData, id, "closed", "status"));
  const m = await getMatch(id);
  await log("match_completed", id, note ? "With a follow-up note" : undefined);
  if (m) await logBooking(m.booking_id, r.old, "complete");
  revalidatePath("/hq");
  redirect(back(formData, id, "complete", "status"));
}

export async function undoMatchedAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const r = await undoMatched(id);
  if (r) {
    await log("match_undone", id);
    const m = await getMatch(id);
    if (m) await logBooking(m.booking_id, r.old, "in_progress");
  }
  revalidatePath("/hq");
  redirect(back(formData, id, r ? "undone" : "closed", "status"));
}

export async function cancelMatchAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if (formData.get("confirm") !== "on") redirect(back(formData, id, "confirm", "status"));
  const r = await cancelMatch(id);
  if (r) {
    await log("match_cancelled", id);
    const m = await getMatch(id);
    if (m) await logBooking(m.booking_id, r.old, "in_progress");
  }
  revalidatePath("/hq");
  redirect(back(formData, id, r ? "cancelled" : "closed", "status"));
}
