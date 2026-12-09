import Link from "next/link";
import { dbConfigured } from "@/lib/db";
import {
  FILTERS,
  HQ_SPORTS,
  KIND_LABEL,
  filterCounts,
  listBookings,
  refreshPayments,
  type InboxFilter,
} from "@/lib/hq/bookings";
import { ago, pounds, ukDay } from "@/lib/hq/format";
import { refreshPaymentsAction } from "@/app/hq/(shell)/bookings/actions";
import { PaymentBadge, StatusBadge, TestBadge, Under18Badge } from "./Badges";

export type InboxParams = { f?: string; q?: string; sport?: string; paid?: string };

const NOTICE: Record<string, string> = {
  no_key: "Payments can't be checked on this version of the site (no Stripe key here).",
  no_permission: "Stripe said no. The Stripe key needs “Checkout Sessions: Read” ticked before HQ can see payments.",
  network: "Couldn't reach Stripe just now. Try again in a minute.",
};

export default async function BookingInbox({ params }: { params: InboxParams }) {
  if (!dbConfigured()) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-base text-amber-900">
        <p className="font-bold">The database isn&apos;t connected yet.</p>
        <p className="mt-1">Once it&apos;s added, every new enquiry and Book now booking lands here.</p>
      </div>
    );
  }

  const filter = (FILTERS.some((x) => x.id === params.f) ? params.f : "all") as InboxFilter;
  const q = (params.q ?? "").trim().slice(0, 80);
  const sport = HQ_SPORTS.some((s) => s.id === params.sport) ? (params.sport as string) : "";

  let check = null;
  try {
    check = await refreshPayments(true);
  } catch {
    check = null;
  }
  const [rows, counts] = await Promise.all([listBookings(filter, q, sport), filterCounts()]);
  const problem = params.paid && NOTICE[params.paid] ? NOTICE[params.paid] : check?.problem === "no_permission" ? NOTICE.no_permission : null;
  const keep = (f: InboxFilter) => {
    const u = new URLSearchParams();
    if (f !== "all") u.set("f", f);
    if (q) u.set("q", q);
    if (sport) u.set("sport", sport);
    const s = u.toString();
    return `/hq${s ? `?${s}` : ""}#s1-inbox`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base text-slate-700">
          {counts.unseen > 0 ? (
            <>
              <span className="mr-1 inline-flex min-w-7 items-center justify-center rounded-full bg-[#C9A96A] px-2 py-0.5 text-sm font-extrabold text-[#0E2141]">
                {counts.unseen}
              </span>
              new, not opened yet
            </>
          ) : (
            "Nothing new to open."
          )}
        </p>
        <div className="flex gap-2">
          <form action={refreshPaymentsAction}>
            <button type="submit" className="min-h-11 rounded-lg border border-[#0E2141]/30 bg-white px-3 text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]">
              Refresh payments
            </button>
          </form>
          <Link href="/hq/bookings/new" className="flex min-h-11 items-center rounded-lg bg-[#0E2141] px-3 text-sm font-bold text-[#C9A96A] hover:bg-[#0E2141]/90">
            Add booking
          </Link>
        </div>
      </div>
      {problem ? <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{problem}</p> : null}
      {params.paid === "ok" ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Payments checked with Stripe.</p>
      ) : null}

      <nav aria-label="Filter bookings" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((x) => (
          <Link
            key={x.id}
            href={keep(x.id)}
            aria-current={filter === x.id ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-bold ${
              filter === x.id ? "border-[#0E2141] bg-[#0E2141] text-white" : "border-slate-300 bg-white text-[#0E2141] hover:border-[#C9A96A]"
            }`}
          >
            {x.label}
            <span className={`rounded-full px-1.5 text-xs ${filter === x.id ? "bg-white/20" : "bg-slate-100"}`}>{counts[x.id]}</span>
          </Link>
        ))}
      </nav>

      <form action="/hq#s1-inbox" method="get" className="grid gap-2 sm:grid-cols-[1fr_14rem_auto]">
        {filter !== "all" ? <input type="hidden" name="f" value={filter} /> : null}
        <label className="sr-only" htmlFor="inbox-q">Search by name or email</label>
        <input
          id="inbox-q"
          name="q"
          defaultValue={q}
          placeholder="Search name or email"
          autoComplete="off"
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base"
        />
        <label className="sr-only" htmlFor="inbox-sport">Sport</label>
        <select id="inbox-sport" name="sport" defaultValue={sport} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base">
          <option value="">All sports</option>
          {HQ_SPORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <button type="submit" className="min-h-11 rounded-lg bg-[#C9A96A] px-4 text-base font-bold text-[#0E2141]">
          Search
        </button>
      </form>

      {filter === "due" ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Bookings kept longer than 12 months since the last contact. Nothing is ever deleted automatically: tell your builder which
          ones to remove, and they&apos;ll do it only after your OK.{" "}
          <Link href="/hq/due" className="font-bold text-[#0E2141] underline">See the full monthly list</Link> (bookings and CV Bank).
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
          <p className="text-base font-bold text-[#0E2141]">
            {filter === "all" && !q && !sport ? "No bookings yet." : "Nothing matches."}
          </p>
          <p className="mt-1 text-base text-slate-600">
            {filter === "all" && !q && !sport
              ? "Every new enquiry and Book now booking will land here."
              : "Try another filter or clear the search."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {rows.map((b) => {
            const unseen = !b.first_viewed_at;
            return (
              <li key={b.id}>
                <Link
                  href={`/hq/bookings/${b.id}`}
                  className={`block h-full rounded-xl border bg-white p-4 shadow-sm transition hover:border-[#C9A96A] ${
                    unseen ? "border-[#C9A96A] border-l-8" : "border-slate-200 border-l-4 border-l-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 break-words text-lg font-extrabold text-[#0E2141]">
                      {unseen ? <span className="sr-only">New: </span> : null}
                      {b.customer_name}
                    </p>
                    <span className="shrink-0 text-xs text-slate-500">{ago(b.created_at)}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-slate-700">{b.sport_label || "Sport not chosen"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <StatusBadge s={b.status} />
                    <PaymentBadge s={b.payment_status} />
                    {b.under_18 ? <Under18Badge /> : null}
                    {b.is_test ? <TestBadge /> : null}
                    {b.open_match === "draft" ? (
                      <span className="inline-flex items-center rounded-full border border-[#C9A96A] bg-white px-2.5 py-0.5 text-xs font-bold text-[#0E2141]">
                        Draft match in progress
                      </span>
                    ) : null}
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
                    <dt className="text-slate-500">Who</dt>
                    <dd className="text-slate-900">
                      {KIND_LABEL[b.kind]}
                      {b.group_size ? `, ${b.group_size} people` : ""}
                    </dd>
                    <dt className="text-slate-500">Where</dt>
                    <dd className="break-words text-slate-900">{b.location_text || "Not given"}</dd>
                    <dt className="text-slate-500">Dates</dt>
                    <dd className="break-words text-slate-900">{b.preferred_dates || (b.days ? `${b.days} day(s)` : "Not given")}</dd>
                    <dt className="text-slate-500">Fee</dt>
                    <dd className="text-slate-900">{b.fee_pence != null ? pounds(b.fee_pence) : b.fee_label || "Not set"}</dd>
                    {filter === "due" ? (
                      <>
                        <dt className="text-slate-500">Keep until</dt>
                        <dd className="font-semibold text-red-800">{ukDay(b.retain_until)}</dd>
                      </>
                    ) : null}
                  </dl>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
