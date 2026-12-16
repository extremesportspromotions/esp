import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { callerHash, isOwner, requireOwner } from "@/lib/hq/auth";
import {
  BOOKING_STATUSES,
  KIND_LABEL,
  SOURCE_LABEL,
  STATUS_LABEL,
  getBooking,
  listNotes,
  markViewed,
} from "@/lib/hq/bookings";
import { ago, pounds, ukDay, ukWhen } from "@/lib/hq/format";
import { logAction } from "@/lib/hq/log";
import { detailRowsFor, medicalView } from "@/lib/hq/bookingDetailView";
import { healthFromNotes } from "@/lib/hq/healthText";
import { PaymentBadge, StatusBadge, TestBadge, Under18Badge } from "@/components/hq/Badges";
import { addNoteAction, setStatusAction } from "../actions";
import { clearHealthAction } from "../health-actions";
import { healthState } from "@/lib/hq/healthClear";
import { ClearHealthDetails } from "@/components/hq/ClearHealthDetails";
import { startMatchAction } from "../../organiser/actions";

export const dynamic = "force-dynamic";

// No customer details in the tab title or the address bar.
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Booking – ESP HQ" } : {};
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 border-b border-slate-100 py-2 last:border-0 sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm text-slate-500">{k}</dt>
      <dd className="min-w-0 break-words text-base text-slate-900">{v || <span className="text-slate-400">Not given</span>}</dd>
    </div>
  );
}

const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const h2 = "text-base font-extrabold text-[#0E2141]";

export default async function BookingDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const { id } = await params;
  const { saved } = await searchParams;
  const b = await getBooking(id);
  if (!b) notFound();
  if (await markViewed(b.id)) {
    await logAction("booking_viewed", await callerHash(), { card: "c1", entityType: "booking", entityId: b.id });
  }
  const notes = await listNotes(b.id);
  const raw = Object.entries(b.raw_enquiry ?? {});
  const extra = detailRowsFor(b);
  const medical = medicalView(b);
  const oldHealth = healthFromNotes(b.notes);
  const health = await healthState(b.id);
  const canClear = health.available && !health.clearedAt && (health.bookingText || health.sensitiveText);
  const tel = (p: string) => (p ? <a className="font-semibold text-[#0E2141] underline" href={`tel:${p.replace(/\s/g, "")}`}>{p}</a> : "");
  const mail = (e: string) => (e ? <a className="font-semibold text-[#0E2141] underline" href={`mailto:${e}`}>{e}</a> : "");

  return (
    <div className="space-y-4">
      <Link href="/hq#s1-inbox" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the inbox
      </Link>

      <div className={box}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="min-w-0 break-words text-2xl font-extrabold text-[#0E2141]">{b.customer_name}</h1>
          <span className="text-sm text-slate-500">Arrived {ago(b.created_at)}</span>
        </div>
        <p className="mt-1 text-base font-semibold text-slate-700">{b.sport_label || "Sport not chosen"}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <StatusBadge s={b.status} />
          <PaymentBadge s={b.payment_status} />
          {b.under_18 ? <Under18Badge /> : null}
          {b.is_test ? <TestBadge /> : null}
        </div>
        {b.under_18 ? (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">
            Under 18: deal with the parent or guardian below, and check their consent before any match.
          </p>
        ) : null}
        {saved && saved !== "health_confirm" && saved !== "health_nothing" ? (
          <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            {saved === "note" ? "Note saved." : saved === "health_cleared" ? "Health details cleared." : "Status saved."}
          </p>
        ) : null}
        {saved === "health_confirm" || saved === "health_nothing" ? (
          <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
            {saved === "health_confirm" ? "Nothing was cleared. Tick the box to confirm first, then press Clear health details again." : "There are no health details left to clear on this booking."}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <section className={box} aria-labelledby="who">
            <h2 id="who" className={h2}>Customer</h2>
            <dl className="mt-2">
              <Row k="Name" v={b.customer_name} />
              <Row k="Email" v={mail(b.customer_email)} />
              <Row k="Phone" v={tel(b.customer_phone)} />
              <Row k="Age group" v={b.under_18 ? "Under 18" : b.age_band} />
              {b.under_18 ? (
                <>
                  <Row k="Guardian" v={b.guardian_name} />
                  <Row k="Guardian phone" v={tel(b.guardian_phone)} />
                  <Row k="Guardian email" v={mail(b.guardian_email)} />
                </>
              ) : null}
            </dl>
          </section>

          <section className={box} aria-labelledby="what">
            <h2 id="what" className={h2}>Booking</h2>
            <dl className="mt-2">
              <Row k="Who" v={`${KIND_LABEL[b.kind]}${b.group_size ? `, ${b.group_size} people` : ""}`} />
              {b.kind !== "individual" ? <Row k="Organisation" v={b.organisation} /> : null}
              {b.kind !== "individual" ? <Row k="Booked as" v={b.booker_type} /> : null}
              <Row k="Sport" v={b.sport_label} />
              <Row k="Level" v={b.level} />
              {extra.map((r) => <Row key={r.k} k={r.k} v={r.v} />)}
              <Row k="Dates" v={b.preferred_dates || (b.days ? `${b.days} day(s), dates to agree` : "")} />
              <Row k="Location" v={b.location_text} />
              <Row k="Will travel" v={b.travel} />
              <Row k="Match fee" v={b.fee_label ? `${b.fee_label}${b.fee_pence != null ? ` (${pounds(b.fee_pence)})` : ""}` : ""} />
              <Row k="Payment" v={<PaymentBadge s={b.payment_status} />} />
              {b.paid_at ? <Row k="Paid" v={ukWhen(b.paid_at)} /> : null}
              {b.payment_status === "pending" && !b.has_session ? (
                <Row k="Stripe" v="No Stripe payment was started. You may need to send a payment link." />
              ) : null}
              <Row k="Notes from form" v={<span className="whitespace-pre-line">{b.notes}</span>} />
              <Row k="Came from" v={SOURCE_LABEL[b.source]} />
              <Row k="Arrived" v={`${ukWhen(b.created_at)} (UK time)`} />
              <Row k="Keep until" v={`${ukDay(b.retain_until)} (12 months after last contact)`} />
            </dl>
          </section>

          {medical.state !== "none" || oldHealth ? (
            <section className={box} aria-labelledby="medical-h" data-medical-section>
              <h2 id="medical-h" className={h2}>Medical requirements (private)</h2>
              {medical.state === "given" ? (
                <>
                  <p data-medical-text className="mt-2 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2 text-base text-slate-900">{medical.text}</p>
                  <p className="mt-2 text-sm text-slate-600">
                    They agreed to share this with the club{medical.consentAt ? ` (ticked ${ukWhen(medical.consentAt)}, UK time)` : ""}. It is never put in the enquiry email, an alert or the copied contact. It goes only into the club email you generate.
                  </p>
                </>
              ) : medical.state === "cleared" ? (
                <p className="mt-2 text-sm text-slate-600">Cleared on {ukWhen(medical.at)} (UK time).</p>
              ) : null}
              {oldHealth ? (
                <>
                  <p className="mt-2 text-sm font-semibold text-slate-700">From the older form (no consent record)</p>
                  <p className="mt-1 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2 text-base text-slate-900">{oldHealth}</p>
                </>
              ) : null}
              {canClear ? <ClearHealthDetails bookingId={b.id} action={clearHealthAction} from="booking" /> : null}
            </section>
          ) : canClear ? (
            <section className={box} aria-labelledby="medical-h" data-medical-section>
              <h2 id="medical-h" className={h2}>Medical requirements (private)</h2>
              <p className="mt-2 text-sm text-slate-600">The private medical row on this booking&apos;s match holds health details.</p>
              <ClearHealthDetails bookingId={b.id} action={clearHealthAction} from="booking" />
            </section>
          ) : null}

          <details className={box}>
            <summary className="flex min-h-11 cursor-pointer items-center text-base font-extrabold text-[#0E2141]">
              Everything they sent ({raw.length})
            </summary>
            {raw.length === 0 ? (
              <p className="mt-2 text-base text-slate-600">Nothing extra (added by hand).</p>
            ) : (
              <dl className="mt-2">
                {raw.map(([k, v]) => (
                  <Row key={k} k={k} v={v} />
                ))}
              </dl>
            )}
          </details>
        </div>

        <div className="space-y-4">
          <section className={box} aria-labelledby="org-h">
            <h2 id="org-h" className={h2}>Organiser</h2>
            {b.open_match ? (
              <>
                <p className="mt-2 text-base text-slate-700">
                  {b.open_match === "draft" ? "Draft match in progress." : "Matched. Mark it complete in the Organiser when it's done."}
                </p>
                <form action={startMatchAction} className="mt-3">
                  <input type="hidden" name="booking" value={b.id} />
                  <button type="submit" className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A]">
                    {b.open_match === "draft" ? "Resume match" : "Open match"}
                  </button>
                </form>
              </>
            ) : b.status === "complete" ? (
              <p className="mt-2 text-base text-slate-700">This booking is complete. See the completion log.</p>
            ) : (
              <form action={startMatchAction} className="mt-3">
                <input type="hidden" name="booking" value={b.id} />
                <button type="submit" className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A]">
                  Start match
                </button>
              </form>
            )}
          </section>

          <section className={box} aria-labelledby="status">
            <h2 id="status" className={h2}>Status</h2>
            <form action={setStatusAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={b.id} />
              <label htmlFor="status-select" className="sr-only">Status</label>
              <select
                id="status-select"
                name="status"
                defaultValue={b.status}
                className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base"
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <button type="submit" className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A]">
                Save status
              </button>
            </form>
          </section>

          <section id="notes" className={`${box} scroll-mt-4`} aria-labelledby="notes-h">
            <h2 id="notes-h" className={h2}>Private notes</h2>
            <form action={addNoteAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={b.id} />
              <label htmlFor="note" className="sr-only">Add a note</label>
              <textarea
                id="note"
                name="note"
                rows={3}
                maxLength={2000}
                required
                placeholder="Add a note (only you can see it)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
              />
              <button type="submit" className="min-h-12 w-full rounded-lg border border-[#0E2141]/30 bg-white px-4 text-base font-bold text-[#0E2141]">
                Add note
              </button>
            </form>
            {notes.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No notes yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {notes.map((n) => (
                  <li key={n.id} className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="whitespace-pre-line break-words text-base text-slate-900">{n.text}</p>
                    <p className="mt-1 text-xs text-slate-500">{ukWhen(n.at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
