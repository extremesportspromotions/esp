import { dbConfigured } from "@/lib/db";
import { callerHash, isOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { KIND_LABEL } from "@/lib/hq/cvbank";
import { logAction } from "@/lib/hq/log";
import { MATCH_STATUS_LABEL, completionLog } from "@/lib/hq/organiser";

export const dynamic = "force-dynamic";

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
const uk = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", dateStyle: "short", timeStyle: "short" });

/** Completion log as CSV (signed in only; otherwise a plain 404). */
export async function GET(req: Request): Promise<Response> {
  if (!(await isOwner()) || !dbConfigured()) return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
  const u = new URL(req.url).searchParams;
  const from = DAY_RE.test(u.get("from") ?? "") ? (u.get("from") as string) : "";
  const to = DAY_RE.test(u.get("to") ?? "") ? (u.get("to") as string) : "";
  const sport = HQ_SPORTS.some((s) => s.id === u.get("sport")) ? (u.get("sport") as string) : "";
  const rows = await completionLog({ from, to, sport }, 5000);
  const head = ["Matched (UK time)", "Customer", "Sport", "Club or coach", "Type", "Status", "Completed (UK time)", "Follow-up note", "Test data"];
  const lines = rows.map((r) =>
    [
      uk.format(r.matched_at), r.customer, r.sport_label, r.club ?? "Entry since deleted", r.club_kind ? KIND_LABEL[r.club_kind] : "",
      MATCH_STATUS_LABEL[r.status], r.completed_at ? uk.format(r.completed_at) : "", r.completion_note, r.is_test ? "Yes" : "",
    ].map(cell).join(","),
  );
  await logAction("matches_exported", await callerHash(), { card: "c1", entityType: "match", detail: `${rows.length} matches` });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(`\ufeff${[head.map(cell).join(","), ...lines].join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="esp-completion-log-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
