import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { INSURANCE_LABEL, KIND_LABEL, TAGS, TAG_LABEL, VETTING_LABEL, cvSportLabels, getCv, listCvNotes } from "@/lib/hq/cvbank";
import { cvUploadsEnabled } from "@/lib/hq/cvFiles";
import { detailFromRow, detailRows, hasDetailColumns } from "@/lib/hq/cvDetailShared";
import { ago, ukDay, ukWhen } from "@/lib/hq/format";
import { TestBadge } from "@/components/hq/Badges";
import CopyContact from "@/components/hq/CopyContact";
import { InsuranceBadge, LeadBadge, TAG_STYLE } from "@/components/hq/CvBadges";
import { addCvNoteAction, deleteCvAction, markUsedAction, toggleTagAction } from "../actions";

export const dynamic = "force-dynamic";

// No names in the tab title or the address bar.
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "CV – ESP HQ" } : {};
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
const btn =
  "flex min-h-12 w-full items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-3 text-base font-bold text-[#0E2141] hover:border-[#C9A96A]";

const SAVED: Record<string, string> = {
  added: "Saved to the CV Bank.",
  edited: "Changes saved.",
  tag: "Tag saved.",
  used: "Marked as used.",
  note: "Note saved.",
};

export default async function CvDetail({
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
  const r = await getCv(id);
  if (!r) notFound();
  const notes = await listCvNotes(r.id);
  const dnu = r.tags.includes("do_not_use");
  const contact = [r.contact_person ? `${r.name} (${r.contact_person})` : r.name, r.email, r.phone].filter(Boolean).join("\n");
  const due = r.review_due;
  const detail = hasDetailColumns(r) ? detailRows(detailFromRow(r)) : null;

  return (
    <div className="space-y-4">
      <Link href="/hq#s2-cv-bank" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the CV Bank
      </Link>

      <div className={`${box} ${dnu ? "border-red-200" : ""}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="min-w-0 break-words text-2xl font-extrabold text-[#0E2141]">{r.name}</h1>
          <span className="text-sm font-semibold text-slate-500">{KIND_LABEL[r.kind]}</span>
        </div>
        <p className="mt-1 text-base font-semibold text-slate-700">{cvSportLabels(r.sport_ids)}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <InsuranceBadge r={r} />
          {r.vetting === "unvetted_lead" ? <LeadBadge /> : null}
          {due ? <span className="inline-flex items-center rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-800">Review due</span> : null}
          {r.is_test ? <TestBadge /> : null}
        </div>
        {dnu ? (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">
            Do Not Use: this entry won&apos;t be offered when matching a booking.
          </p>
        ) : null}
        {saved && SAVED[saved] ? (
          <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{SAVED[saved]}</p>
        ) : null}
        {saved === "confirm" ? (
          <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Tick the box to confirm before deleting.
          </p>
        ) : null}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <CopyContact id={r.id} text={contact} className={btn} />
          <form action={markUsedAction}>
            <input type="hidden" name="id" value={r.id} />
            <button type="submit" className={btn}>Mark as used</button>
          </form>
          <a href="#notes" className={btn}>Add private note</a>
          <Link href={`/hq/cv-bank/${r.id}/edit`} className={btn}>Edit</Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <section id="tags" className={`${box} scroll-mt-4`} aria-labelledby="tags-h">
            <h2 id="tags-h" className={h2}>Tags</h2>
            <p className="mt-1 text-sm text-slate-600">Tap to switch a tag on or off.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TAGS.map((t) => {
                const on = r.tags.includes(t);
                return (
                  <form key={t} action={toggleTagAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="tag" value={t} />
                    <input type="hidden" name="on" value={on ? "0" : "1"} />
                    <button
                      type="submit"
                      aria-pressed={on}
                      className={`min-h-12 w-full rounded-lg border px-3 text-base font-bold ${on ? TAG_STYLE[t] : "border-dashed border-slate-300 bg-white text-slate-600"}`}
                    >
                      {on ? "✓ " : "+ "}
                      {TAG_LABEL[t]}
                    </button>
                  </form>
                );
              })}
            </div>
          </section>

          <section className={box} aria-labelledby="cv-h">
            <h2 id="cv-h" className={h2}>Full CV</h2>
            <dl className="mt-2">
              <Row k="Sports" v={cvSportLabels(r.sport_ids)} />
              <Row k="Town" v={r.town} />
              <Row k="County or region" v={r.region} />
              <Row k="Postcode" v={r.postcode} />
              <Row k="Qualifications" v={<span className="whitespace-pre-line">{r.qualifications}</span>} />
              <Row
                k="Insurance"
                v={`${INSURANCE_LABEL[r.insurance_status]}${r.insurance_expiry ? `, ends ${ukDay(r.insurance_expiry)}` : ""}`}
              />
              <Row k="Largest group" v={r.group_capacity ? `${r.group_capacity} people` : ""} />
              <Row k="Teaching style" v={<span className="whitespace-pre-line">{r.teaching_style}</span>} />
              <Row k="Best suits" v={<span className="whitespace-pre-line">{r.suits_notes}</span>} />
              <Row k="Their prices" v={<span className="whitespace-pre-line">{r.price_note}</span>} />
              <Row k="Vetted or lead" v={VETTING_LABEL[r.vetting]} />
              <Row k="Agreed to be matched" v={r.agreed_to_matching == null ? "Not known" : r.agreed_to_matching ? "Yes" : "No"} />
              <Row k="Used" v={r.times_used ? `${r.times_used} time${r.times_used === 1 ? "" : "s"}, last ${ago(r.last_used_at!)}` : "Not yet"} />
              <Row
                k="CV file"
                v={
                  r.cv_file_path && cvUploadsEnabled() ? (
                    <a href={`/hq/cv-bank/${r.id}/file`} target="_blank" rel="noopener" className="font-semibold text-[#0E2141] underline">
                      Open the CV file ({r.cv_file_type === "application/pdf" ? "PDF" : "image"})
                    </a>
                  ) : (
                    ""
                  )
                }
              />
              <Row k="Added" v={`${ukWhen(r.created_at)} (UK time)`} />
              <Row k="Last contact" v={ukDay(r.last_contact_at)} />
              <Row k="Review by" v={`${ukDay(r.review_by)} (24 months after last contact)`} />
            </dl>
          </section>

          <section id="who" className={`${box} scroll-mt-4`} aria-labelledby="who-h">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="who-h" className={h2}>Who they take, where, when and price</h2>
              <Link href={`/hq/cv-bank/${r.id}/edit`} className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] underline">Edit</Link>
            </div>
            {detail ? (
              <dl className="mt-2">
                {detail.map((d) => (
                  <Row key={d.k} k={d.k} v={d.v ? <span className="whitespace-pre-line">{d.v}</span> : ""} />
                ))}
              </dl>
            ) : (
              <p className="mt-2 text-base text-slate-600">
                Not yet collected: levels coached, age range, travel distance, availability, their own charge, governing body and access needs.
              </p>
            )}
          </section>

          <details className={box}>
            <summary className="flex min-h-11 cursor-pointer items-center text-base font-extrabold text-[#0E2141]">Show contact</summary>
            <dl className="mt-2">
              <Row k="Contact person" v={r.contact_person} />
              <Row k="Email" v={r.email ? <a className="break-all font-semibold text-[#0E2141] underline" href={`mailto:${r.email}`}>{r.email}</a> : ""} />
              <Row k="Phone" v={r.phone ? <a className="font-semibold text-[#0E2141] underline" href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a> : ""} />
              <Row
                k="Website"
                v={r.website ? <a className="break-all font-semibold text-[#0E2141] underline" href={r.website} target="_blank" rel="noopener noreferrer">{r.website}</a> : ""}
              />
            </dl>
          </details>
        </div>

        <div className="space-y-4">
          <section id="notes" className={`${box} scroll-mt-4`} aria-labelledby="notes-h">
            <h2 id="notes-h" className={h2}>Private notes</h2>
            <form action={addCvNoteAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={r.id} />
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
              <button type="submit" className={btn}>Add note</button>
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

          <section id="delete" className={`${box} scroll-mt-4 border-red-200`} aria-labelledby="delete-h">
            <h2 id="delete-h" className="text-base font-extrabold text-red-900">Delete this entry</h2>
            <p className="mt-1 text-sm text-slate-600">Removes it, its notes and its CV file for good. This can&apos;t be undone.</p>
            <form action={deleteCvAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={r.id} />
              <label className="flex min-h-11 items-center gap-3 text-base">
                <input type="checkbox" name="confirm" className="h-5 w-5" required /> Yes, delete it for good
              </label>
              <button type="submit" className="min-h-12 w-full rounded-lg border border-red-300 bg-white px-4 text-base font-bold text-red-800 hover:bg-red-50">
                Delete
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
