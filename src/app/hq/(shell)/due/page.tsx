import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { dueForDeletion } from "@/lib/hq/bookings";
import { KIND_LABEL, cvSportLabels, cvsDueForDeletion } from "@/lib/hq/cvbank";
import { ukDay } from "@/lib/hq/format";
import { TestBadge } from "@/components/hq/Badges";
import { keepCvAction } from "../cv-bank/actions";
import { matchCountsFor } from "@/lib/hq/organiser";

export const dynamic = "force-dynamic";
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Due for deletion – ESP HQ" } : {};
}

const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const SAVED: Record<string, string> = { kept: "Kept for 24 more months.", deleted: "Entry deleted for good." };

/**
 * The monthly "Due for deletion" list. HQ never deletes anything by itself.
 * Bookings: 12 months after last contact. CV Bank clubs and coaches: 24 months after last contact.
 */
export default async function DueList({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const { saved } = await searchParams;
  const [bookings, cvs] = await Promise.all([dueForDeletion(), cvsDueForDeletion()]);
  const matches = await matchCountsFor(bookings.map((b) => b.id));
  return (
    <div className="space-y-4">
      <Link href="/hq" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to HQ
      </Link>
      <div className={box}>
        <h1 className="text-xl font-extrabold text-[#0E2141]">Due for deletion</h1>
        <p className="mt-1 text-base text-slate-700">
          Check this list once a month. Nothing is ever deleted automatically: each one waits for your decision.
        </p>
        {saved && SAVED[saved] ? (
          <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{SAVED[saved]}</p>
        ) : null}
      </div>

      <section className={box} aria-labelledby="due-cv">
        <h2 id="due-cv" className="text-base font-extrabold text-[#0E2141]">
          CV Bank <span className="font-semibold text-slate-500">({cvs.length})</span>
        </h2>
        <p className="mt-1 text-sm text-slate-600">Clubs and coaches with no contact for 24 months. Keep them for another 24 months, or delete them.</p>
        {cvs.length === 0 ? (
          <p className="mt-3 text-base text-slate-600">Nothing due.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {cvs.map((r) => (
              <li key={r.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <Link href={`/hq/cv-bank/${r.id}`} className="min-w-0 break-words text-base font-extrabold text-[#0E2141] hover:underline">
                    {r.name}
                  </Link>
                  {r.is_test ? <TestBadge /> : null}
                </div>
                <p className="text-sm text-slate-700">
                  {KIND_LABEL[r.kind]} · {cvSportLabels(r.sport_ids)}
                </p>
                <p className="text-sm text-slate-600">
                  Last contact {ukDay(r.last_contact_at)} · review was due <span className="font-semibold text-red-800">{ukDay(r.review_by)}</span>
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <form action={keepCvAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className="min-h-12 w-full rounded-lg border border-[#0E2141]/30 bg-white px-3 text-sm font-bold text-[#0E2141]">
                      Keep 24 months
                    </button>
                  </form>
                  <Link
                    href={`/hq/cv-bank/${r.id}#delete`}
                    className="flex min-h-12 w-full items-center justify-center rounded-lg border border-red-300 bg-white px-3 text-sm font-bold text-red-800"
                  >
                    Open to delete
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={box} aria-labelledby="due-bk">
        <h2 id="due-bk" className="text-base font-extrabold text-[#0E2141]">
          Bookings <span className="font-semibold text-slate-500">({bookings.length})</span>
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Bookings kept longer than 12 months since the last contact. Tell your builder which ones to remove, and they&apos;ll do it only after your OK.
          A booking&apos;s Organiser matches and completion log entries go with it.
        </p>
        {bookings.length === 0 ? (
          <p className="mt-3 text-base text-slate-600">Nothing due.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-lg border border-slate-200 p-3">
                <Link href={`/hq/bookings/${b.id}`} className="break-words text-base font-extrabold text-[#0E2141] hover:underline">
                  {b.customer_name}
                </Link>
                <p className="text-sm text-slate-600">
                  {b.sport_label || "Sport not chosen"} · keep until <span className="font-semibold text-red-800">{ukDay(b.retain_until)}</span>
                </p>
                {matches[b.id] ? (
                  <p className="text-sm text-slate-600">
                    Plus {matches[b.id]} Organiser match{matches[b.id] === 1 ? "" : "es"}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
