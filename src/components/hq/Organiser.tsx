import Link from "next/link";
import { dbConfigured } from "@/lib/db";
import { KIND_LABEL } from "@/lib/hq/bookings";
import { ago } from "@/lib/hq/format";
import { MATCH_STATUS_LABEL, bookingsToMatch, listOpenMatches, type MatchStatus } from "@/lib/hq/organiser";
import { startMatchAction } from "@/app/hq/(shell)/organiser/actions";
import { PaymentBadge, StatusBadge, TestBadge, Under18Badge } from "./Badges";

const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold";
const MATCH_STYLE: Record<MatchStatus, string> = {
  draft: "border-[#C9A96A] bg-white text-[#0E2141]",
  matched: "border-[#0E2141] bg-[#0E2141] text-white",
  complete: "border-slate-300 bg-slate-200 text-slate-800",
  cancelled: "border-slate-300 bg-white text-slate-600",
};

export function MatchStatusBadge({ s }: { s: MatchStatus }) {
  return <span className={`${base} ${MATCH_STYLE[s]}`}>{MATCH_STATUS_LABEL[s]}</span>;
}

const link =
  "flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-3 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]";

/** Card 1, Section 3 on the HQ home page: resume paused work, or start a match from an open booking. */
export default async function Organiser() {
  if (!dbConfigured()) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-base text-amber-900">
        <p className="font-bold">The database isn&apos;t connected yet.</p>
      </div>
    );
  }
  const [open, toMatch] = await Promise.all([listOpenMatches(), bookingsToMatch()]);
  return (
    <div className="space-y-5">
      <p className="text-base text-slate-700">
        Pick a booking, find a club or coach from your CV Bank, fill the match form and copy the introduction emails. Nothing is
        sent from here.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/hq/organiser/log" className={link}>Completion log</Link>
        <Link href="/hq/bookings/new" className={link}>Add a booking by hand</Link>
      </div>

      <div>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#C9A96A]">Resume ({open.length})</h3>
        {open.length === 0 ? (
          <p className="mt-2 text-base text-slate-600">No matches in progress.</p>
        ) : (
          <ul className="mt-2 grid gap-3 lg:grid-cols-2">
            {open.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/hq/organiser/${m.id}`}
                  className="block h-full rounded-xl border border-slate-200 border-l-4 border-l-[#C9A96A] bg-white p-4 shadow-sm hover:border-[#C9A96A]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 break-words text-lg font-extrabold text-[#0E2141]">{m.customer || "Match"}</p>
                    <span className="shrink-0 text-xs text-slate-500">{ago(m.updated_at)}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">{m.sport_label || "Sport not chosen"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <MatchStatusBadge s={m.status} />
                    {m.is_test ? <TestBadge /> : null}
                  </div>
                  <p className="mt-2 break-words text-sm text-slate-700">
                    {m.club ? `Chosen: ${m.club}` : `${m.shortlisted} shortlisted, none chosen yet`}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#C9A96A]">Start a match ({toMatch.length})</h3>
        <p className="mt-1 text-sm text-slate-600">Open bookings with no match yet, newest first.</p>
        {toMatch.length === 0 ? (
          <p className="mt-2 text-base text-slate-600">Nothing waiting. New bookings appear here.</p>
        ) : (
          <ul className="mt-2 grid gap-3 lg:grid-cols-2">
            {toMatch.map((b) => (
              <li key={b.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/hq/bookings/${b.id}`} className="min-w-0 break-words text-lg font-extrabold text-[#0E2141] hover:underline">
                    {b.customer_name}
                  </Link>
                  <span className="shrink-0 text-xs text-slate-500">{ago(b.created_at)}</span>
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  {b.sport_label || "Sport not chosen"} · {KIND_LABEL[b.kind]}
                  {b.group_size ? `, ${b.group_size} people` : ""}
                </p>
                <p className="break-words text-sm text-slate-600">
                  {[b.location_text, b.preferred_dates].filter(Boolean).join(" · ") || "No area or dates given"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <StatusBadge s={b.status} />
                  <PaymentBadge s={b.payment_status} />
                  {b.under_18 ? <Under18Badge /> : null}
                  {b.is_test ? <TestBadge /> : null}
                </div>
                <form action={startMatchAction} className="mt-3">
                  <input type="hidden" name="booking" value={b.id} />
                  <button type="submit" className="min-h-11 w-full rounded-lg bg-[#0E2141] px-3 text-sm font-bold text-[#C9A96A]">
                    Start match
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
