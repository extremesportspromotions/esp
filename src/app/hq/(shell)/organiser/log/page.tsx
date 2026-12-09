import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { KIND_LABEL } from "@/lib/hq/cvbank";
import { ukWhen } from "@/lib/hq/format";
import { completionLog } from "@/lib/hq/organiser";
import { TestBadge } from "@/components/hq/Badges";
import { MatchStatusBadge } from "@/components/hq/Organiser";

export const dynamic = "force-dynamic";
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Completion log – ESP HQ" } : {};
}

const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const field = "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-base";
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CompletionLog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const sp = await searchParams;
  const from = DAY_RE.test(first(sp.from) ?? "") ? (first(sp.from) as string) : "";
  const to = DAY_RE.test(first(sp.to) ?? "") ? (first(sp.to) as string) : "";
  const sport = HQ_SPORTS.some((s) => s.id === first(sp.sport)) ? (first(sp.sport) as string) : "";
  const rows = await completionLog({ from, to, sport });
  const q = new URLSearchParams();
  if (from) q.set("from", from);
  if (to) q.set("to", to);
  if (sport) q.set("sport", sport);
  const qs = q.toString();

  return (
    <div className="space-y-4">
      <Link href="/hq#s3-organiser" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the Organiser
      </Link>
      <div className={box}>
        <h1 className="text-xl font-extrabold text-[#0E2141]">Completion log</h1>
        <p className="mt-1 text-base text-slate-700">Who was matched with whom, when, and your follow-up notes.</p>
        <form method="get" action="/hq/organiser/log" className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <div className="grid grid-cols-2 gap-2 sm:contents">
            <div className="min-w-0">
              <label htmlFor="from" className="text-sm font-semibold text-slate-700">Matched from</label>
              <input id="from" name="from" type="date" defaultValue={from} className={field} />
            </div>
            <div className="min-w-0">
              <label htmlFor="to" className="text-sm font-semibold text-slate-700">to</label>
              <input id="to" name="to" type="date" defaultValue={to} className={field} />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="sport" className="text-sm font-semibold text-slate-700">Sport</label>
            <select id="sport" name="sport" defaultValue={sport} className={field}>
              <option value="">All sports</option>
              {HQ_SPORTS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="min-h-11 self-end rounded-lg bg-[#C9A96A] px-4 text-base font-bold text-[#0E2141]">
            Show
          </button>
        </form>
        <a
          href={`/hq/organiser/log/export${qs ? `?${qs}` : ""}`}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-[#0E2141]/30 bg-white px-3 text-sm font-bold text-[#0E2141]"
        >
          Download CSV
        </a>
      </div>

      <section className={box} aria-labelledby="log-h">
        <h2 id="log-h" className="text-base font-extrabold text-[#0E2141]">
          Matches <span className="font-semibold text-slate-500">({rows.length})</span>
        </h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-base text-slate-600">{from || to || sport ? "Nothing matches these filters." : "No matches yet."}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {rows.map((r) => (
              <li key={r.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <Link href={`/hq/organiser/${r.id}`} className="min-w-0 break-words text-base font-extrabold text-[#0E2141] hover:underline">
                    {r.customer || "Customer"} → {r.club ?? "entry since deleted"}
                  </Link>
                  <div className="flex flex-wrap gap-1">
                    <MatchStatusBadge s={r.status} />
                    {r.is_test ? <TestBadge /> : null}
                  </div>
                </div>
                <p className="text-sm text-slate-700">
                  {r.sport_label || "Sport not chosen"}
                  {r.club_kind ? ` · ${KIND_LABEL[r.club_kind]}` : ""}
                </p>
                <p className="text-sm text-slate-600">Matched {ukWhen(r.matched_at)} (UK time)</p>
                {r.completed_at ? <p className="text-sm text-slate-600">Completed {ukWhen(r.completed_at)} (UK time)</p> : null}
                {r.completion_note ? (
                  <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2 text-base text-slate-900">{r.completion_note}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
