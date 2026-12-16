import Link from "next/link";
import type { ReactNode } from "react";
import type { BookingRow } from "@/lib/hq/bookings";
import { INSURANCE_LABEL, KIND_LABEL, VETTING_LABEL, cvSportLabels, type CvNote, type CvRow } from "@/lib/hq/cvbank";
import { ago, pounds, ukDay, ukWhen } from "@/lib/hq/format";
import { detailFromRow, detailRows, hasDetailColumns } from "@/lib/hq/cvDetailShared";
import { healthFromNotes, withoutHealthLines } from "@/lib/hq/healthText";
import { detailRowsFor, medicalView } from "@/lib/hq/bookingDetailView";
import { answeredBookingDetail } from "@/lib/hq/bookings";
import type { ChecklistItem } from "@/lib/hq/checklist";
import type { MatchForm } from "@/lib/hq/organiser";
import { PaymentBadge, TestBadge, Under18Badge } from "./Badges";
import { InsuranceBadge, LeadBadge, TagBadge, insuranceState } from "./CvBadges";
import CopyText from "./CopyText";

/**
 * Card 1, Stage 5A: both sides of a match, side by side on a laptop and stacked on a phone.
 * Only existing columns are shown. Things the forms don't collect yet are named in one quiet line, not as empty rows.
 * Read only. Sends nothing, writes nothing.
 */
const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const h2 = "text-base font-extrabold text-[#0E2141]";
const copyBtn =
  "flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-3 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]";
const summary = "flex min-h-11 cursor-pointer items-center justify-between gap-2 text-base font-extrabold text-[#0E2141]";

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-slate-500">{k}</dt>
      <dd className="min-w-0 break-words text-slate-900">{children}</dd>
    </>
  );
}
const Blank = ({ children = "Not given" }: { children?: ReactNode }) => <span className="text-slate-500">{children}</span>;
const val = (s: string) => (s.trim() ? s.trim() : null);

export function Checklist({ items }: { items: ChecklistItem[] }) {
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);
  return (
    <section id="todo" className={`${box} scroll-mt-4`} aria-labelledby="todo-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="todo-h" className={h2}>Still to fulfil</h2>
        {open.length ? (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
            {open.length} {open.length === 1 ? "thing" : "things"} to sort
          </span>
        ) : (
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900">All done</span>
        )}
      </div>
      {open.length ? (
        <ul className="mt-3 space-y-2">
          {open.map((i) => (
            <li key={i.id}>
              <a
                href={i.href ?? "#form"}
                className="flex min-h-11 items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-2 hover:border-[#C9A96A]"
              >
                <span aria-hidden className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-amber-400 bg-white text-xs font-bold text-amber-800">!</span>
                <span className="min-w-0">
                  <span className="block text-base font-bold text-[#0E2141]">{i.label}</span>
                  {i.detail ? <span className="block text-sm text-slate-700">{i.detail}</span> : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-base text-slate-700">Everything on the list is done.</p>
      )}
      {done.length ? (
        <details className="mt-3 rounded-lg border border-slate-200 px-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-[#0E2141]">Done ({done.length})</summary>
          <ul className="space-y-1 pb-3">
            {done.map((i) => (
              <li key={i.id} className="flex items-start gap-2 text-sm text-slate-800">
                <span aria-hidden className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-600 text-xs font-bold text-white">✓</span>
                <span className="min-w-0">
                  {i.label}
                  {i.detail ? <span className="text-slate-500"> · {i.detail}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

export function StudentPanel({ b, form, isTest }: { b: BookingRow; form: MatchForm; isTest: boolean }) {
  const raw = b.raw_enquiry ?? {};
  const has5d = answeredBookingDetail(b);
  const goal = (has5d && b.goal ? b.goal : withoutHealthLines(b.notes)).trim();
  const health = healthFromNotes(b.notes);
  const extra = detailRowsFor(b);
  const medical = medicalView(b);
  const formBooking = b.source === "enquiry_form" || b.source === "directory";
  const under18 = form.under18;
  const who = form.customerName || b.customer_name;
  const contact = [
    who,
    form.customerEmail,
    form.customerPhone,
    under18 && form.guardianName ? `Parent or guardian: ${form.guardianName}` : "",
    under18 ? form.guardianEmail : "",
    under18 ? form.guardianPhone : "",
  ]
    .filter(Boolean)
    .join("\n");
  const grouped = b.kind !== "individual";
  const consent = raw["Parent/guardian consent"];
  return (
    <details id="student" open className={`${box} scroll-mt-4`}>
      <summary className={summary}>
        <span>Student</span>
        <span className="flex flex-wrap justify-end gap-1.5">
          {under18 ? <Under18Badge /> : null}
          {isTest ? <TestBadge /> : null}
        </span>
      </summary>
      <p className="text-sm text-slate-600">As saved in the match form, plus the rest of the booking.</p>
      <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 items-baseline text-sm">
        <Row k="Name">{val(who) ?? <Blank />}</Row>
        <Row k="Email">
          {val(form.customerEmail) ? <a className="inline-flex min-h-11 items-center break-all font-semibold text-[#0E2141] underline" href={`mailto:${form.customerEmail}`}>{form.customerEmail}</a> : <Blank />}
        </Row>
        <Row k="Phone">
          {val(form.customerPhone) ? <a className="inline-flex min-h-11 items-center font-semibold text-[#0E2141] underline" href={`tel:${form.customerPhone.replace(/\s/g, "")}`}>{form.customerPhone}</a> : <Blank />}
        </Row>
        <Row k="Best time to call">{val((has5d ? extra.find((r) => r.k === "Best time to call")?.v : "") || (raw["Best time to call"] ?? "")) ?? <Blank />}</Row>
        {under18 ? (
          <>
            <Row k="Guardian">{val(form.guardianName) ?? <Blank />}</Row>
            <Row k="Guardian email">{val(form.guardianEmail) ? <span className="break-all">{form.guardianEmail}</span> : <Blank />}</Row>
            <Row k="Guardian phone">{val(form.guardianPhone) ?? <Blank />}</Row>
            <Row k="Guardian consent">{has5d && b.guardian_consent != null ? (b.guardian_consent ? "Yes, confirmed on the form" : "No") : consent ? <span>{consent.startsWith("Yes") ? "Yes, confirmed on the form" : consent}</span> : <Blank />}</Row>
          </>
        ) : null}
        <Row k="Sport">{b.sport_label || <Blank />}</Row>
        <Row k="Booking type">{b.fee_label || <Blank />}</Row>
        <Row k="Level">{val(form.level) ?? <Blank />}</Row>
        {extra.filter((r) => r.k === "Experience").map((r) => <Row key={r.k} k={r.k}>{r.v || <Blank />}</Row>)}
        {extra.filter((r) => r.k === "Exact age" || r.k === "Anyone under 18 in the group").map((r) => <Row key={r.k} k={r.k}>{r.v || <Blank />}</Row>)}
        <Row k="Goal">{goal ? <span className="whitespace-pre-line">{goal}</span> : <Blank />}</Row>
        <Row k="Dates">{val(form.dates) ?? (formBooking ? <Blank>Not asked on the form yet</Blank> : <Blank />)}</Row>
        <Row k="Area">{val(form.location) ?? <Blank />}</Row>
        {extra.filter((r) => r.k === "Postcode" || r.k.startsWith("Budget")).map((r) => <Row key={r.k} k={r.k}>{r.v || <Blank />}</Row>)}
        <Row k="Will travel">{b.travel || <Blank />}</Row>
        {grouped ? (
          <>
            <Row k="Group size">{val(form.groupSize) ?? <Blank />}</Row>
            <Row k="Organisation">{val(form.organisation) ?? <Blank />}</Row>
            <Row k="Booked by">{b.booker_type || <Blank />}</Row>
            <Row k="Days">{b.days || <Blank />}</Row>
          </>
        ) : null}
        <Row k="Match fee">
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <PaymentBadge s={b.payment_status} />
            {b.fee_pence != null ? <span>{pounds(b.fee_pence)}</span> : null}
          </span>
        </Row>
        <Row k="Arrived">{ukWhen(b.created_at)} (UK time)</Row>
      </dl>
      <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-[#0E2141]">Health and access (private)</summary>
        <div className="space-y-2 pb-3 text-sm">
          {medical.state === "given" ? (
            <>
              <p className="font-semibold text-slate-700">Medical requirements, in their words</p>
              <p data-medical-text className="whitespace-pre-line break-words rounded-lg bg-white px-3 py-2 text-base text-slate-900">{medical.text}</p>
              <p className="text-slate-600">
                They agreed to share this with the club{medical.consentAt ? ` (ticked ${ukWhen(medical.consentAt)}, UK time)` : ""}. It goes only into the club email you generate. It is left out of the match form, the copied contact and every alert.
              </p>
            </>
          ) : medical.state === "cleared" ? (
            <p className="text-slate-600">Cleared on {ukWhen(medical.at)} (UK time).</p>
          ) : null}
          {health ? (
            <>
              <p className="font-semibold text-slate-700">From the older form</p>
              <p className="whitespace-pre-line break-words rounded-lg bg-white px-3 py-2 text-base text-slate-900">{health}</p>
              <p className="text-slate-600">
                Only you can see this. It is left out of the match form and the emails, because there is no consent record for it. If it matters, ask the club directly.
              </p>
            </>
          ) : null}
          {medical.state === "none" && !health ? <p className="text-slate-600">Nothing given.</p> : null}
        </div>
      </details>
      {has5d ? null : (
        <p className="mt-3 text-sm text-slate-500">
          Not yet collected: experience, exact age for under 18s, postcode, budget and medical requirements.
        </p>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <CopyText text={contact} className={copyBtn} />
        <Link href={`/hq/bookings/${b.id}`} className={copyBtn}>Open the booking</Link>
      </div>
    </details>
  );
}

export function CoachPanel({ cv, notes, deleted, reply }: { cv: CvRow | null; notes: CvNote[]; deleted: boolean; reply: string | null }) {
  if (!cv) {
    return (
      <section id="coach" className={`${box} scroll-mt-4`} aria-labelledby="coach-h">
        <h2 id="coach-h" className={h2}>Club or coach</h2>
        <p className="mt-2 text-base text-slate-700">
          {deleted ? "The chosen entry has since been deleted from the CV Bank." : "Not chosen yet. Pick one from the shortlist (step 2) and their details show here."}
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Not yet collected on CV entries: levels coached, age range, travel radius, availability, governing body and access needs.
        </p>
      </section>
    );
  }
  const place = [cv.town, cv.region, cv.postcode].filter(Boolean).join(", ");
  const contact = [cv.contact_person ? `${cv.name} (${cv.contact_person})` : cv.name, cv.email, cv.phone].filter(Boolean).join("\n");
  const ins = insuranceState(cv);
  const note = notes[0]?.text;
  const detail = hasDetailColumns(cv) ? detailRows(detailFromRow(cv)) : null;
  const given = detail ? detail.filter((d) => d.v) : [];
  const missing = detail ? detail.filter((d) => !d.v).map((d) => d.k.toLowerCase()) : [];
  return (
    <details id="coach" open className={`${box} scroll-mt-4`}>
      <summary className={summary}>
        <span>Club or coach</span>
        <span className="shrink-0 text-xs font-semibold text-slate-500">{KIND_LABEL[cv.kind]}</span>
      </summary>
      <Link href={`/hq/cv-bank/${cv.id}`} className="block break-words text-lg font-extrabold text-[#0E2141] hover:underline">
        {cv.name}
      </Link>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {cv.tags.map((t) => <TagBadge key={t} t={t} />)}
        {cv.vetting === "unvetted_lead" ? <LeadBadge /> : null}
        <InsuranceBadge r={cv} />
        {cv.is_test ? <TestBadge /> : null}
      </div>
      <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 items-baseline text-sm">
        <Row k="Teaches">{cvSportLabels(cv.sport_ids) || <Blank />}</Row>
        <Row k="Contact">{val(cv.contact_person) ?? <Blank />}</Row>
        <Row k="Email">{cv.email ? <a className="inline-flex min-h-11 items-center break-all font-semibold text-[#0E2141] underline" href={`mailto:${cv.email}`}>{cv.email}</a> : <Blank />}</Row>
        <Row k="Phone">{cv.phone ? <a className="inline-flex min-h-11 items-center font-semibold text-[#0E2141] underline" href={`tel:${cv.phone.replace(/\s/g, "")}`}>{cv.phone}</a> : <Blank />}</Row>
        <Row k="Website">{cv.website ? <span className="break-all">{cv.website}</span> : <Blank />}</Row>
        <Row k="Base">{place || <Blank />}</Row>
        <Row k="Qualifications">{val(cv.qualifications) ? <span className="whitespace-pre-line">{cv.qualifications}</span> : <Blank />}</Row>
        <Row k="Insurance">
          {INSURANCE_LABEL[cv.insurance_status]}
          {cv.insurance_expiry ? `, to ${ukDay(cv.insurance_expiry)}` : ""}
          {ins.tone === "warn" || ins.tone === "bad" ? <span className="font-semibold text-red-800"> ({ins.label})</span> : null}
        </Row>
        <Row k="Group size">{cv.group_capacity ? `Takes up to ${cv.group_capacity}` : <Blank />}</Row>
        {given.map((d) => (
          <Row key={d.k} k={d.k}><span className="whitespace-pre-line">{d.v}</span></Row>
        ))}
        <Row k="Price note">{val(cv.price_note) ? <span className="whitespace-pre-line">{cv.price_note}</span> : <Blank />}</Row>
        <Row k="Teaching style">{val(cv.teaching_style) ?? <Blank />}</Row>
        <Row k="Suits">{val(cv.suits_notes) ?? <Blank />}</Row>
        <Row k="Vetting">{VETTING_LABEL[cv.vetting]}</Row>
        <Row k="Reply">{reply ?? <Blank>Not on this shortlist</Blank>}</Row>
        <Row k="Used">{cv.times_used ? `${cv.times_used}×, last ${ago(cv.last_used_at!)}` : "Not yet"}</Row>
        <Row k="Last contact">{ukDay(cv.last_contact_at)}</Row>
        {note ? <Row k="Latest note"><span className="line-clamp-3 whitespace-pre-line">{note}</span></Row> : null}
      </dl>
      <p className="mt-3 text-sm text-slate-500">
        {detail
          ? missing.length
            ? `Not yet collected: ${missing.join(", ")}.`
            : null
          : "Not yet collected: levels coached, age range, travel distance, availability, their own charge, governing body and access needs."}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <CopyText text={contact} className={copyBtn} />
        <Link href={`/hq/cv-bank/${cv.id}`} className={copyBtn}>View full CV</Link>
      </div>
    </details>
  );
}
