"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS, isUuid } from "@/lib/hq/bookings";
import { TAGS, TAG_LABEL, getCv, keepForReview, toggleTag, type CvTag } from "@/lib/hq/cvbank";
import { deleteCvEntry } from "@/lib/hq/cvDelete";
import { logAction } from "@/lib/hq/log";
import { addToShortlist } from "@/lib/hq/organiser";

/**
 * CV Library bulk actions (Stage 5B). Every one needs the signed-in owner, checks each id, caps the batch at 100,
 * and goes through the same functions as the single-entry buttons, so each CV gets its own activity-log line.
 * Nothing here sends anything. Only plain ids and a fixed choice are read from the form, never names or contact details.
 */
const MAX = 100;
const str = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const idsOf = (f: FormData): string[] => [...new Set(f.getAll("ids").filter((v): v is string => typeof v === "string" && isUuid(v)))].slice(0, MAX);

function back(f: FormData, msg: string, n: number, extra = 0): never {
  const sport = str(f, "sport", 20);
  const u = new URLSearchParams();
  if (sport === "none" || HQ_SPORTS.some((s) => s.id === sport)) u.set("sport", sport);
  u.set("msg", msg);
  u.set("n", String(n));
  if (extra) u.set("skip", String(extra));
  revalidatePath("/hq");
  redirect(`/hq/cv-library?${u.toString()}`);
}

/** Add or remove one tag on every selected CV. "op" is "add:<tag>" or "remove:<tag>", bound by the button. */
export async function bulkTagAction(op: string, formData: FormData): Promise<void> {
  await requireOwner();
  const ids = idsOf(formData);
  const [verb, tag] = String(op).slice(0, 40).split(":") as ["add" | "remove", CvTag];
  if (!ids.length || !["add", "remove"].includes(verb) || !TAGS.includes(tag)) back(formData, "none", 0);
  const on = verb === "add";
  const who = await callerHash();
  let changed = 0;
  for (const id of ids) {
    if (!(await getCv(id))) continue;
    if ((await toggleTag(id, tag, on)) !== null) {
      changed += 1;
      await logAction("cv_tag_changed", who, { card: "c1", entityType: "cv", entityId: id, detail: `${TAG_LABEL[tag]} ${on ? "on" : "off"} (CV Library)` });
    }
  }
  back(formData, on ? "tag_added" : "tag_removed", changed, ids.length - changed);
}

/** "Mark reviewed" is the existing review step: keep the entry for 24 more months from today. No new column. */
export async function bulkReviewedAction(formData: FormData): Promise<void> {
  await requireOwner();
  const ids = idsOf(formData);
  if (!ids.length) back(formData, "none", 0);
  const who = await callerHash();
  let n = 0;
  for (const id of ids) {
    if ((await getCv(id)) && (await keepForReview(id))) {
      n += 1;
      await logAction("cv_review_kept", who, { card: "c1", entityType: "cv", entityId: id, detail: "Marked reviewed (CV Library)" });
    }
  }
  back(formData, "reviewed", n, ids.length - n);
}

/** Add the selected CVs to the shortlist of one open match, using the same rules as the Organiser (Do Not Use is refused). */
export async function bulkShortlistAction(formData: FormData): Promise<void> {
  await requireOwner();
  const ids = idsOf(formData);
  const matchId = str(formData, "match", 40);
  if (!ids.length || !isUuid(matchId)) back(formData, "none", 0);
  const who = await callerHash();
  let added = 0;
  for (const id of ids) {
    const r = await addToShortlist(matchId, id);
    if (r === "added") {
      added += 1;
      await logAction("match_shortlist_added", who, { card: "c1", entityType: "match", entityId: matchId, detail: "From the CV Library" });
    }
  }
  back(formData, "shortlisted", added, ids.length - added);
}

/** Bulk delete. Needs the confirm box, and the count shown on the screen must match the ids received. */
export async function bulkDeleteAction(formData: FormData): Promise<void> {
  await requireOwner();
  const ids = idsOf(formData);
  if (!ids.length) back(formData, "none", 0);
  if (formData.get("confirm") !== "on" || str(formData, "count", 6) !== String(ids.length)) back(formData, "confirm", 0);
  let n = 0;
  for (const id of ids) if (await deleteCvEntry(id)) n += 1; // one activity-log line per CV, inside deleteCvEntry
  back(formData, "deleted", n);
}
