import { dbConfigured, withTimeout } from "@/lib/db";
import { bookingDetailAvailable } from "@/lib/hq/bookings";

/**
 * Tells the public enquiry form whether the private database has the Stage 5D columns (migration 0005).
 * Answers only { detail: true | false }, nothing else, and false on ANY problem, so the form falls back to the earlier
 * questions and a booking can never be lost on a missing column. Public on purpose: it reveals nothing private.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  let detail = false;
  try {
    detail = dbConfigured() ? await withTimeout(bookingDetailAvailable(), 4000) : false;
  } catch {
    detail = false;
  }
  return Response.json({ detail }, { headers: { "Cache-Control": "no-store" } });
}
