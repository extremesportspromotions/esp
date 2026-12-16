import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS, KIND_LABEL as BOOKING_KIND_LABEL, consentedMedical, getBooking } from "@/lib/hq/bookings";
import { KIND_LABEL, cvSportLabels, cvSportCounts, getCv, listCvNotes } from "@/lib/hq/cvbank";
import { buildChecklist } from "@/lib/hq/checklist";
import { ukWhen, pounds } from "@/lib/hq/format";
import {
  MATCH_STATUS_LABEL,
  REPLIES,
  REPLY_LABEL,
  findClubs,
  getMatch,
  listShortlist,
  type FindResult,
} from "@/lib/hq/organiser";
import { PaymentBadge, TestBadge, Under18Badge } from "@/components/hq/Badges";
import { InsuranceBadge, LeadBadge, TagBadge, insuranceState } from "@/components/hq/CvBadges";
import { Checklist, CoachPanel, StudentPanel } from "@/components/hq/MatchSides";
import PairWindow from "@/components/hq/PairWindow";
import { buildPairView } from "@/lib/hq/pairServer";
import { ROW_TITLE } from "@/lib/hq/pair";
import { MatchStatusBadge } from "@/components/hq/Organiser";
import MatchForm from "./MatchForm";
import {
  cancelMatchAction,
  chooseClubAction,
  markCompleteAction,
  markMatchedAction,
  setReplyAction,
  shortlistAddAction,
  shortlistRemoveAction,
  undoMatchedAction,
} from "../actions";

export const dynamic = "force-dynamic";

// No customer details in the tab title or the address bar. Signed out, the 404 carries no HQ wording.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Organiser – ESP HQ" } : {};
}

const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const h2 = "text-base font-extrabold text-[#0E2141]";
const field = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const btn =
  "flex min-h-11 w-full items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-3 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]";
const primary = "flex min-h-12 w-full items-center justify-center rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A]";
const MILES = [10, 25, 50, 100];

const FLASH: Record<string, { text: string; bad?: boolean }> = {
  added: { text: "Added to the shortlist." },
  already: { text: "That one is already on the shortlist." },
  dnu: { text: "That entry is marked Do Not Use, so it can't be shortlisted or chosen.", bad: true },
  closed: { text: "This match is closed, so that can't be changed.", bad: true },
  missing: { text: "That entry couldn't be found.", bad: true },
  removed: { text: "Removed from the shortlist." },
  reply: { text: "Reply saved." },
  chosen: { text: "Chosen. The match form now uses this club or coach." },
  not_shortlisted: { text: "Add it to the shortlist first.", bad: true },
  matched: { text: "Marked as matched. The booking now shows Matched." },
  complete: { text: "Marked complete. It's in the completion log." },
  undone: { text: "Moved back to draft. The booking shows In progress." },
  cancelled: { text: "Match cancelled. The booking shows In progress, so you can start again." },
  confirm: { text: "Tick the box to confirm first.", bad: true },
  m_no_club: { text: "Choose a club or coach from the shortlist first.", bad: true },
  m_dnu: { text: "The chosen club or coach is marked Do Not Use. Choose another one.", bad: true },
  m_closed: { text: "This match is already marked.", bad: true },
  m_missing: { text: "This match no longer exists.", bad: true },
  m_pair: { text: "Matched is blocked while sport, level or age is Not met. Fix the row, or record a reason in the matching window below.", bad: true },
  pair_saved: { text: "Row saved for this match." },
  pair_reset: { text: "Row reset to the booking and the CV entry." },
  pair_status: { text: "Status saved." },
  pair_need_reason: { text: "Add a one-line reason first.", bad: true },
  pair_override: { text: "Reason recorded. You can mark this as matched now." },
  pair_override_gone: { text: "Override removed." },
  pair_nothing: { text: "Nothing is blocked, so there's nothing to override." },
  pair_nocv: { text: "Choose a club or coach first.", bad: true },
  pair_cv: { text: "Saved for this match and on the CV entry." },
  pair_cv_nodetail: { text: "Saved for this match. The coach details database update isn't applied yet, so only the other fields reached the CV entry." },
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function MatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const { id } = await params;
  const sp = await searchParams;
  const m = await getMatch(id);
  if (!m) notFound();

  const open = m.status === "draft";
  const groupSize = Number.parseInt(m.form.groupSize, 10);
  // Find clubs: starts with the booking's sport and location.
  const searched = first(sp.find) === "1";
  const sportParam = first(sp.sport);
  const sport = searched ? (HQ_SPORTS.some((s) => s.id === sportParam) ? (sportParam as string) : "") : m.sport_id;
  const loc = (searched ? (first(sp.loc) ?? "") : m.form.location).trim().slice(0, 60);
  const milesN = Number.parseInt(first(sp.miles) ?? "", 10);
  const miles = MILES.includes(milesN) ? milesN : null;
  const leads = first(sp.leads) === "1";
  const shortlist = await listShortlist(m.id);
  // Stage 5A: both sides of the match and the checklist. Reads only.
  const [booking, chosenCv, sportCounts] = await Promise.all([
    getBooking(m.booking_id),
    m.cv_id ? getCv(m.cv_id) : Promise.resolve(null),
    cvSportCounts(),
  ]);
  const chosenNotes = chosenCv ? await listCvNotes(chosenCv.id) : [];
  const chosenReply = chosenCv ? (shortlist.find((s) => s.cv_id === chosenCv.id)?.reply ?? null) : null;
  const pairView = booking ? await buildPairView(m, booking, chosenCv, true) : null;
  const checklist =
    m.status === "draft" || m.status === "matched"
      ? buildChecklist({
          status: m.status,
          paymentStatus: m.payment_status,
          sportId: m.sport_id,
          form: m.form,
          shortlisted: shortlist.length,
          chosen: chosenCv
            ? { reply: chosenReply, groupCapacity: chosenCv.group_capacity, insurance: insuranceState(chosenCv) }
            : null,
          introMade: Boolean(m.intro_generated_at),
          pairBlocked: pairView ? pairView.result.blockers.map((b) => ROW_TITLE[b]) : undefined,
        })
      : null;
  const todoCount = checklist ? checklist.filter((i) => !i.done).length : 0;
  const countFor = (id: string) => sportCounts.bySport.find((c) => c.sport_id === id)?.total ?? 0;
  let found: FindResult | null = null;
  if (open) {
    found = await findClubs({
      sport,
      loc,
      miles,
      leads,
      groupSize: Number.isFinite(groupSize) && groupSize > 0 ? groupSize : null,
      matchId: m.id,
    });
  }
  const q = new URLSearchParams();
  if (searched) {
    q.set("find", "1");
    if (sport) q.set("sport", sport);
    if (loc) q.set("loc", loc);
    if (miles) q.set("miles", String(miles));
    if (leads) q.set("leads", "1");
  }
  const keep = q.toString();
  const saved = first(sp.saved);
  const flash = saved ? FLASH[saved] : undefined;
  const pairFlash = Boolean(saved && (saved.startsWith("pair") || saved === "m_pair"));
  const pairBlocked = Boolean(pairView && pairView.result.blockers.length);
  const chosenDnu = (m.c_tags ?? []).includes("do_not_use");
  const hidden = (name: string, value: string) => <input type="hidden" name={name} value={value} />;
  const common = (
    <>
      {hidden("id", m.id)}
      {hidden("q", keep)}
    </>
  );

  return (
    <div className="space-y-4">
      <Link href="/hq#s3-organiser" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the Organiser
      </Link>

      <div className={box}>
        <p className="text-sm font-bold uppercase tracking-wide text-[#C9A96A]">Organiser</p>
        <h1 className="min-w-0 break-words text-2xl font-extrabold text-[#0E2141]">{m.form.customerName || "Match"}</h1>
        <p className="mt-1 text-base font-semibold text-slate-700">
          {m.sport_label || "Sport not chosen"} · {BOOKING_KIND_LABEL[m.b_kind]}
          {m.form.groupSize ? `, ${m.form.groupSize} people` : ""}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <MatchStatusBadge s={m.status} />
          <PaymentBadge s={m.payment_status} />
          {m.form.under18 ? <Under18Badge /> : null}
          {m.is_test ? <TestBadge /> : null}
          {checklist ? (
            <a href="#todo" className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              {todoCount ? `${todoCount} ${todoCount === 1 ? "thing" : "things"} to sort` : "All done"}
            </a>
          ) : null}
        </div>
        <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-slate-500">Match fee</dt>
          <dd className="min-w-0 break-words text-slate-900">
            {m.fee_label ? `${m.fee_label}${m.fee_pence != null ? ` (${pounds(m.fee_pence)})` : ""}` : "Not set"}
          </dd>
          <dt className="text-slate-500">Chosen</dt>
          <dd className="min-w-0 break-words font-semibold text-slate-900">
            {m.c_name ? `${m.c_name} (${KIND_LABEL[m.c_kind ?? "club"]})` : m.cv_id === null && m.status !== "draft" ? "Entry since deleted" : "Not chosen yet"}
          </dd>
          <dt className="text-slate-500">Last saved</dt>
          <dd className="text-slate-900">{ukWhen(m.updated_at)} (UK time)</dd>
        </dl>
        <Link href={`/hq/bookings/${m.booking_id}`} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] underline">
          Open the booking
        </Link>
        {m.payment_status !== "paid" ? (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            This booking isn&apos;t marked Paid, so the customer email leaves out the match fee line.
          </p>
        ) : null}
        {chosenDnu ? (
          <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">
            The chosen club or coach is now marked Do Not Use. Choose another one before you make the emails or mark it matched.
          </p>
        ) : null}
        {flash && !pairFlash ? (
          <p
            role="status"
            className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
              flash.bad ? "border-red-200 bg-red-50 text-red-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {flash.text}
          </p>
        ) : null}
      </div>

      {checklist ? <Checklist items={checklist} /> : null}

      {booking ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <StudentPanel b={booking} form={m.form} isTest={m.b_is_test} />
          <CoachPanel
            cv={chosenCv}
            notes={chosenNotes}
            deleted={!chosenCv && m.cv_id === null && m.status !== "draft"}
            reply={chosenReply ? REPLY_LABEL[chosenReply] : null}
          />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          {found ? (
            <section id="find" className={`${box} scroll-mt-4`} aria-labelledby="find-h">
              <h2 id="find-h" className={h2}>1. Find a club or coach</h2>
              <p className="mt-1 text-sm text-slate-600">
                From your CV Bank, for this booking&apos;s sport and area. Best first: vetted, then Preferred, Verified and Available, then
                big enough for the group, then nearest. Do Not Use entries never appear.
              </p>
              <form method="get" action={`/hq/organiser/${m.id}#find`} className="mt-3 grid gap-2">
                <input type="hidden" name="find" value="1" />
                <label className="text-sm font-semibold text-slate-700" htmlFor="f-sport">Sport</label>
                <select id="f-sport" name="sport" defaultValue={sport} className={field}>
                  <option value="">Any sport</option>
                  {HQ_SPORTS.map((s) => (
                    <option key={s.id} value={s.id}>{countFor(s.id) ? `${s.label} (${countFor(s.id)})` : s.label}</option>
                  ))}
                </select>
                <label className="text-sm font-semibold text-slate-700" htmlFor="f-loc">Town or postcode</label>
                <input id="f-loc" name="loc" defaultValue={loc} placeholder="e.g. Newquay or TR7" autoComplete="off" className={field} />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-sm font-semibold text-slate-700" htmlFor="f-miles">Within</label>
                    <select id="f-miles" name="miles" defaultValue={miles ? String(miles) : ""} className={field}>
                      <option value="">Any distance</option>
                      {MILES.map((n) => (
                        <option key={n} value={n}>{n} miles</option>
                      ))}
                    </select>
                  </div>
                  <label className="flex min-h-11 items-end gap-2 pb-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" name="leads" value="1" defaultChecked={leads} className="h-5 w-5" />
                    Include leads not vetted yet
                  </label>
                </div>
                <button type="submit" className="min-h-11 rounded-lg bg-[#C9A96A] px-4 text-base font-bold text-[#0E2141]">
                  Find
                </button>
              </form>
              {loc && !found.placed ? (
                <p className="mt-2 text-sm text-slate-600">Couldn&apos;t place &ldquo;{loc}&rdquo; on the map, so matching towns come first instead.</p>
              ) : null}
              <p className="mt-3 text-sm text-slate-600">
                {found.rows.length} found
                {found.hiddenDnu ? ` · ${found.hiddenDnu} Do Not Use hidden` : ""}
                {found.hiddenLeads ? ` · ${found.hiddenLeads} lead${found.hiddenLeads === 1 ? "" : "s"} not vetted yet hidden` : ""}
              </p>
              {found.rows.length === 0 ? (
                <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
                  <p className="text-base font-bold text-[#0E2141]">Nothing matches.</p>
                  <p className="mt-1 text-sm text-slate-600">Try any sport, a wider distance, or add a club or coach to the CV Bank.</p>
                </div>
              ) : (
                <ul className="mt-2 space-y-2">
                  {found.rows.map((r) => (
                    <li key={r.id} className="rounded-lg border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/hq/cv-bank/${r.id}`} className="min-w-0 break-words text-base font-extrabold text-[#0E2141] hover:underline">
                          {r.name}
                        </Link>
                        {r.miles != null ? <span className="shrink-0 text-sm font-semibold text-slate-600">{Math.round(r.miles)} mi</span> : null}
                      </div>
                      <p className="text-sm text-slate-700">
                        {KIND_LABEL[r.kind]} · {cvSportLabels(r.sport_ids)}
                        {r.town || r.region ? ` · ${[r.town, r.region].filter(Boolean).join(", ")}` : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {r.tags.map((t) => <TagBadge key={t} t={t} />)}
                        {r.vetting === "unvetted_lead" ? <LeadBadge /> : null}
                        <InsuranceBadge r={r} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {r.group_capacity ? `Takes up to ${r.group_capacity}` : "Group size not known"}
                        {r.cap_ok === false ? <span className="font-semibold text-red-800"> · smaller than this group</span> : null}
                        {r.agreed_to_matching === false ? <span className="font-semibold text-red-800"> · hasn&apos;t agreed to matching</span> : null}
                        {r.times_used ? ` · used ${r.times_used}×` : ""}
                      </p>
                      {r.shortlisted ? (
                        <p className="mt-2 text-sm font-bold text-emerald-800">On the shortlist</p>
                      ) : (
                        <form action={shortlistAddAction} className="mt-2">
                          {common}
                          {hidden("cv", r.id)}
                          <button type="submit" className={btn}>Add to shortlist</button>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          <section id="shortlist" className={`${box} scroll-mt-4`} aria-labelledby="sl-h">
            <h2 id="sl-h" className={h2}>{open ? "2. " : ""}Shortlist ({shortlist.length})</h2>
            <p className="mt-1 text-sm text-slate-600">Keep track of who you&apos;ve asked, then choose one.</p>
            {shortlist.length === 0 ? (
              <p className="mt-3 text-base text-slate-600">Nobody shortlisted yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {shortlist.map((s) => {
                  const dnu = s.tags.includes("do_not_use");
                  const chosen = m.cv_id === s.cv_id;
                  return (
                    <li
                      key={s.cv_id}
                      className={`rounded-lg border p-3 ${chosen ? "border-[#C9A96A] border-l-8" : "border-slate-200"} ${dnu ? "bg-red-50/60" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/hq/cv-bank/${s.cv_id}`} className="min-w-0 break-words text-base font-extrabold text-[#0E2141] hover:underline">
                          {s.name}
                        </Link>
                        {chosen ? <span className="shrink-0 rounded-full bg-[#0E2141] px-2.5 py-0.5 text-xs font-bold text-[#C9A96A]">Chosen</span> : null}
                      </div>
                      <p className="text-sm text-slate-700">
                        {KIND_LABEL[s.kind]} · {cvSportLabels(s.sport_ids)}
                        {s.town ? ` · ${s.town}` : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {s.tags.map((t) => <TagBadge key={t} t={t} />)}
                        {s.vetting === "unvetted_lead" ? <LeadBadge /> : null}
                        <InsuranceBadge r={s} />
                      </div>
                      {dnu ? (
                        <p className="mt-2 text-sm font-semibold text-red-900">Marked Do Not Use since it was shortlisted. It can&apos;t be chosen.</p>
                      ) : null}
                      {open ? (
                        <div className="mt-2 grid gap-2">
                          <form action={setReplyAction} className="grid grid-cols-[1fr_auto] gap-2">
                            {common}
                            {hidden("cv", s.cv_id)}
                            <label className="sr-only" htmlFor={`reply-${s.cv_id}`}>Reply</label>
                            <select id={`reply-${s.cv_id}`} name="reply" defaultValue={s.reply} className={field}>
                              {REPLIES.map((r) => (
                                <option key={r} value={r}>{REPLY_LABEL[r]}</option>
                              ))}
                            </select>
                            <button type="submit" className="min-h-11 rounded-lg border border-[#0E2141]/30 bg-white px-3 text-sm font-bold text-[#0E2141]">
                              Save
                            </button>
                          </form>
                          <div className="grid grid-cols-2 gap-2">
                            {!chosen && !dnu ? (
                              <form action={chooseClubAction}>
                                {common}
                                {hidden("cv", s.cv_id)}
                                <button type="submit" className="min-h-11 w-full rounded-lg bg-[#0E2141] px-3 text-sm font-bold text-[#C9A96A]">
                                  Choose
                                </button>
                              </form>
                            ) : (
                              <span />
                            )}
                            <form action={shortlistRemoveAction}>
                              {common}
                              {hidden("cv", s.cv_id)}
                              <button type="submit" className="min-h-11 w-full rounded-lg border border-red-300 bg-white px-3 text-sm font-bold text-red-800">
                                Remove
                              </button>
                            </form>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-sm text-slate-600">Reply: {REPLY_LABEL[s.reply]}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-4">
          <section id="form" className={`${box} scroll-mt-4`} aria-labelledby="form-h">
            <h2 id="form-h" className={h2}>{open ? "3. " : ""}Match form and emails</h2>
            <MatchForm
              id={m.id}
              initial={m.form}
              editable={m.status === "draft" || m.status === "matched"}
              chosen={m.c_name && !chosenDnu ? m.c_name : null}
              generatedAt={m.intro_generated_at ? ukWhen(m.intro_generated_at) : null}
            />
          </section>

          <section id="status" className={`${box} scroll-mt-4`} aria-labelledby="st-h">
            <h2 id="st-h" className={h2}>{open ? "4. " : ""}Status: {MATCH_STATUS_LABEL[m.status]}</h2>
            {m.matched_at ? <p className="mt-1 text-sm text-slate-600">Matched {ukWhen(m.matched_at)} (UK time)</p> : null}
            {m.completed_at ? <p className="text-sm text-slate-600">Completed {ukWhen(m.completed_at)} (UK time)</p> : null}
            {m.completion_note ? (
              <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2 text-base text-slate-900">{m.completion_note}</p>
            ) : null}
            {m.status === "draft" ? (
              <form action={markMatchedAction} className="mt-3">
                {common}
                <button type="submit" className={primary} disabled={!m.c_name || chosenDnu || pairBlocked}>
                  Mark as matched
                </button>
                {pairBlocked ? (
                  <p className="mt-1 text-sm font-semibold text-red-900">
                    Blocked: {pairView?.result.blockers.map((b) => ROW_TITLE[b]).join(", ")} is Not met.{" "}
                    <a href="#pair-override" className="underline">Fix it or record a reason</a>
                  </p>
                ) : null}
                <p className="mt-1 text-sm text-slate-600">
                  {m.c_name && !chosenDnu
                    ? "The booking shows Matched and the club or coach's use count goes up. Nothing is sent."
                    : "Choose a club or coach from the shortlist first."}
                </p>
              </form>
            ) : null}
            {m.status === "matched" ? (
              <>
                <form action={markCompleteAction} className="mt-3 space-y-2">
                  {common}
                  <label htmlFor="note" className="text-sm font-semibold text-slate-700">Follow-up note (optional)</label>
                  <textarea
                    id="note"
                    name="note"
                    rows={3}
                    maxLength={2000}
                    placeholder="e.g. Session booked for 14 March"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
                  />
                  <button type="submit" className={primary}>Mark complete</button>
                </form>
                <form action={undoMatchedAction} className="mt-2">
                  {common}
                  <button type="submit" className={btn}>Move back to draft</button>
                </form>
              </>
            ) : null}
            {m.status === "draft" || m.status === "matched" ? (
              <details className="mt-3 rounded-lg border border-slate-200 px-3">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-red-800">Cancel this match</summary>
                <form action={cancelMatchAction} className="space-y-2 pb-3">
                  {common}
                  <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" name="confirm" className="h-5 w-5" />
                    Yes, cancel it. The booking goes back to In progress.
                  </label>
                  <button type="submit" className="min-h-11 w-full rounded-lg border border-red-300 bg-white px-3 text-sm font-bold text-red-800">
                    Cancel match
                  </button>
                </form>
              </details>
            ) : null}
            <Link href="/hq/organiser/log" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] underline">
              Completion log
            </Link>
          </section>
        </div>
      </div>

      {pairView ? (
        <PairWindow
          matchId={m.id}
          q={keep}
          r={pairView.result}
          editable={m.status === "draft" || m.status === "matched"}
          hasDetail={pairView.hasDetail}
          cvName={chosenCv ? chosenCv.name : null}
          medical={{
            text: m.pair.sensitive?.student ?? (booking ? consentedMedical(booking) : ""),
            access: m.pair.sensitive?.coachAccess ?? chosenCv?.accommodates_access ?? "",
            notes: m.pair.sensitive?.coachNotes ?? chosenCv?.access_notes ?? "",
          }}
          flash={flash && pairFlash ? flash : null}
        />
      ) : null}
    </div>
  );
}
