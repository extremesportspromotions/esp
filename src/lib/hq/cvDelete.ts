import "server-only";
import { callerHash } from "@/lib/hq/auth";
import { KIND_LABEL, deleteCv, getCv } from "@/lib/hq/cvbank";
import { removeCvFile } from "@/lib/hq/cvFiles";
import { logAction } from "@/lib/hq/log";

/**
 * The one way a CV Bank entry is deleted: remove the entry (its notes and shortlist rows go with it), remove its
 * private CV file, and write ONE activity-log line with no name or contact. The single-entry Delete button and the
 * CV Library's bulk delete both call this, so they do exactly the same thing. Returns true if an entry was deleted.
 */
export async function deleteCvEntry(id: string): Promise<boolean> {
  const r = (await getCv(id)) ? await deleteCv(id) : null;
  if (!r) return false;
  await removeCvFile(r.file);
  await logAction("cv_deleted", await callerHash(), { card: "c1", entityType: "cv", entityId: id, detail: `${KIND_LABEL[r.kind]} entry deleted` });
  return true;
}
