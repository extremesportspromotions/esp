"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import { clearHealthDetails } from "@/lib/hq/healthClear";
import { logAction } from "@/lib/hq/log";

/**
 * Stage 5F: the "Clear health details" button. Only the signed-in owner can run this (signed out = plain 404).
 * Needs the confirmation tick. The activity log records only that it happened, never the medical text.
 */
export async function clearHealthAction(formData: FormData): Promise<void> {
  await requireOwner();
  const v = formData.get("id");
  const id = typeof v === "string" ? v.trim().slice(0, 40) : "";
  const fromDue = formData.get("from") === "due";
  const back = (saved: string) => (fromDue ? `/hq/due?saved=${saved}#due-medical` : `/hq/bookings/${encodeURIComponent(id)}?saved=${saved}#medical-h`);
  if (formData.get("confirm") !== "on") redirect(back("health_confirm"));
  const r = await clearHealthDetails(id);
  if (r.ok) {
    await logAction("health_details_cleared", await callerHash(), {
      card: "c1",
      entityType: "booking",
      entityId: id,
      detail: `Cleared the Medical requirements and the private medical row on ${r.matches} match${r.matches === 1 ? "" : "es"} (details not logged)`,
    });
  }
  revalidatePath("/hq/due");
  revalidatePath("/hq/bookings/[id]", "page");
  revalidatePath("/hq/organiser/[id]", "page");
  redirect(back(r.ok ? "health_cleared" : r.why === "nothing" ? "health_nothing" : "health_missing"));
}
