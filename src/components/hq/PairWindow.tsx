import type { ReactNode } from "react";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { DAYS, DAY_LABEL, LEVELS, LEVEL_LABEL, MONTH_LABEL, penceToField } from "@/lib/hq/cvDetailShared";
import {
  AGE_BANDS,
  BLOCKING,
  ROW_TITLE,
  STATUSES,
  STATUS_WORD,
  type PairResult,
  type PairRow,
  type RowId,
  type Status,
} from "@/lib/hq/pair";
import {
  clearPairOverrideAction,
  resetPairRowAction,
  savePairRowAction,
  savePairRowToCvAction,
  setPairOverrideAction,
  setPairStatusAction,
} from "@/app/hq/(shell)/organiser/pair-actions";

/**
 * Card 1, Stage 5C: the paired Student vs Coach window at the bottom of a match.
 * A server component with plain forms: no client code, so it stays light on a phone. Nothing is sent.
 * Each row is one stacked card at 384px, and three columns (student, status, coach) on a laptop.
 */
const box = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const input = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900";
const label = "text-sm font-semibold text-slate-700";
const chip =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 has-[:checked]:border-[#0E2141] has-[:checked]:bg-slate-100";
const primary = "flex min-h-11 w-full items-center justify-center rounded-lg bg-[#0E2141] px-4 text-sm font-bold text-white disabled:opacity-50";
const secondary = "flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-[#0E2141]";
const summaryCls = "flex min-h-11 cursor-pointer items-center text-sm font-bold text-[#0E2141]";

export const STATUS_STYLE: Record<Status, { box: string; icon: string; bar: string }> = {
  met: { box: "border-emerald-300 bg-emerald-50 text-emerald-900", icon: "✓", bar: "bg-emerald-500" },
  not_met: { box: "border-red-300 bg-red-50 text-red-900", icon: "✕", bar: "bg-red-500" },
  unknown: { box: "border-amber-300 bg-amber-50 text-amber-900", icon: "?", bar: "bg-amber-400" },
  not_needed: { box: "border-slate-300 bg-slate-100 text-slate-700", icon: "–", bar: "bg-slate-300" },
};

export function StatusChip({ s, hand }: { s: Status; hand?: boolean }) {
  const st = STATUS_STYLE[s];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-extrabold ${st.box}`}>
      <span aria-hidden>{st.icon}</span>
      {STATUS_WORD[s]}
      {hand ? <span className="text-xs font-semibold">(by hand)</span> : null}
    </span>
  );
}

export function PairSummary({ r }: { r: PairResult }) {
  const order: Status[] = ["met", "not_met", "unknown", "not_needed"];
  return (
    <div>
      <p className="text-lg font-extrabold text-[#0E2141]" id="pair-summary">
        {r.met} of {r.counted} met
      </p>
      <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`${r.met} of ${r.counted} met`}>
        {order.map((s) => (r.counts[s] ? <span key={s} className={STATUS_STYLE[s].bar} style={{ width: `${(r.counts[s] / 9) * 100}%` }} /> : null))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
        {order.map((s) => (
          <li key={s}>
            <span aria-hidden>{STATUS_STYLE[s].icon}</span> {r.counts[s]} {STATUS_WORD[s].toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}

const Lines = ({ lines }: { lines: string[] }) => (
  <div className="space-y-0.5 text-base text-slate-900">
    {lines.map((l, i) => (
      <p key={i} className={`break-words ${l.includes("not yet collected") || l.includes("Not yet collected") || l.startsWith("No club") ? "text-slate-500" : ""}`}>
        {l}
      </p>
    ))}
  </div>
);

function Field({ id, text, children }: { id: string; text: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={label}>{text}</label>
      {children}
    </div>
  );
}

function StudentFields({ row, id, r }: { row: RowId; id: string; r: PairResult }) {
  const s = r.s;
  const k = (n: string) => `${id}-s-${n}`;
  switch (row) {
    case "sport":
      return (
        <Field id={k("sport")} text="Sport the student wants">
          <select id={k("sport")} name="s_sport" defaultValue={s.sport} className={input}>
            <option value="">Not known</option>
            {HQ_SPORTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </Field>
      );
    case "level":
      return (
        <>
          <Field id={k("level")} text="Their level">
            <select id={k("level")} name="s_level" defaultValue={s.level} className={input}>
              <option value="">Not known</option>
              {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
          </Field>
          <Field id={k("exp")} text="How much they've done before">
            <input id={k("exp")} name="s_experience" defaultValue={s.experience} maxLength={200} className={input} placeholder="e.g. A few times" />
          </Field>
        </>
      );
    case "age":
      return (
        <>
          <Field id={k("band")} text="Age group">
            <select id={k("band")} name="s_ageBand" defaultValue={s.ageBand} className={input}>
              <option value="">Not known</option>
              {AGE_BANDS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </Field>
          <Field id={k("years")} text="Exact age (if known)">
            <input id={k("years")} name="s_ageYears" type="number" inputMode="numeric" min={0} max={120} defaultValue={s.ageYears ?? ""} className={input} />
          </Field>
          <label className={chip}>
            <input type="checkbox" name="s_under18" value="1" defaultChecked={s.under18} className="h-5 w-5" /> Under 18
          </label>
        </>
      );
    case "place": {
      const opts = [10, 25, 50, 100, 9999];
      const cur = s.travelMiles;
      return (
        <>
          <Field id={k("town")} text="Their town or area">
            <input id={k("town")} name="s_town" defaultValue={s.town} maxLength={120} className={input} />
          </Field>
          <Field id={k("travel")} text="How far they will travel">
            <select id={k("travel")} name="s_travelMiles" defaultValue={cur ?? ""} className={input}>
              <option value="">Not known</option>
              {cur != null && !opts.includes(cur) ? <option value={cur}>Up to {cur} miles</option> : null}
              {opts.map((o) => <option key={o} value={o}>{o === 9999 ? "Anywhere in the UK" : `Up to ${o} miles`}</option>)}
            </select>
          </Field>
        </>
      );
    }
    case "dates":
      return (
        <>
          <Field id={k("dates")} text="When they'd like to train">
            <input id={k("dates")} name="s_dates" defaultValue={s.dates} maxLength={200} className={input} placeholder="e.g. A Saturday in June" />
          </Field>
          <label className={chip}>
            <input type="checkbox" name="s_flexible" value="1" defaultChecked={s.flexible} className="h-5 w-5" /> Flexible on dates
          </label>
        </>
      );
    case "budget":
      return (
        <Field id={k("budget")} text="Most they'd spend on the club's own charge (£)">
          <input id={k("budget")} name="s_budgetMax" type="number" inputMode="numeric" min={0} defaultValue={s.budgetMax ?? ""} className={input} />
        </Field>
      );
    case "group":
      return (
        <>
          <label className={chip}>
            <input type="checkbox" name="s_solo" value="1" defaultChecked={s.solo} className="h-5 w-5" /> Just one student
          </label>
          <Field id={k("size")} text="Group size">
            <input id={k("size")} name="s_groupSize" type="number" inputMode="numeric" min={1} max={999} defaultValue={s.groupSize ?? ""} className={input} />
          </Field>
        </>
      );
    default:
      return <p className="text-sm text-slate-600">Nothing to ask the student for this row.</p>;
  }
}

function CoachFields({ row, id, r, sens }: { row: RowId; id: string; r: PairResult; sens: { access: string; notes: string } }) {
  const c = r.c;
  const k = (n: string) => `${id}-c-${n}`;
  switch (row) {
    case "sport":
      return (
        <fieldset>
          <legend className={label}>Sports they teach</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {HQ_SPORTS.map((x) => (
              <label key={x.id} className={chip}>
                <input type="checkbox" name="c_sports" value={x.id} defaultChecked={c.sports.includes(x.id)} className="h-5 w-5" /> {x.label}
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "level":
      return (
        <fieldset>
          <legend className={label}>Levels they coach</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <label key={l} className={chip}>
                <input type="checkbox" name="c_levels" value={l} defaultChecked={c.levels.includes(l)} className="h-5 w-5" /> {LEVEL_LABEL[l]}
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "age":
      return (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Field id={k("min")} text="Youngest">
              <input id={k("min")} name="c_ageMin" type="number" inputMode="numeric" min={0} max={120} defaultValue={c.ageMin ?? ""} className={input} />
            </Field>
            <Field id={k("max")} text="Oldest">
              <input id={k("max")} name="c_ageMax" type="number" inputMode="numeric" min={0} max={120} defaultValue={c.ageMax ?? ""} className={input} />
            </Field>
          </div>
          <Field id={k("u18")} text="Takes under-18s">
            <select id={k("u18")} name="c_takesUnder18" defaultValue={c.takesUnder18} className={input}>
              <option value="">Not yet collected</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Not sure</option>
            </select>
          </Field>
        </>
      );
    case "place":
      return (
        <Field id={k("radius")} text="Will travel (miles, 0 = students come to them)">
          <input id={k("radius")} name="c_radius" type="number" inputMode="numeric" min={0} max={9999} defaultValue={c.radius ?? ""} className={input} />
        </Field>
      );
    case "dates":
      return (
        <>
          <fieldset>
            <legend className={label}>Months available</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {MONTH_LABEL.map((m, i) => (
                <label key={m} className={`${chip} min-w-14 justify-center`}>
                  <input type="checkbox" name="c_months" value={i + 1} defaultChecked={c.months.includes(i + 1)} className="h-5 w-5" /> {m}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className={label}>Days available</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <label key={d} className={chip}>
                  <input type="checkbox" name="c_days" value={d} defaultChecked={c.days.includes(d)} className="h-5 w-5" /> {DAY_LABEL[d]}
                </label>
              ))}
            </div>
          </fieldset>
          <Field id={k("note")} text="Availability note">
            <input id={k("note")} name="c_availNote" defaultValue={c.availNote} maxLength={300} className={input} />
          </Field>
        </>
      );
    case "budget":
      return (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Field id={k("from")} text="Their charge from (£)">
              <input id={k("from")} name="c_priceFrom" type="number" inputMode="decimal" min={0} step="any" defaultValue={penceToField(c.priceFrom)} className={input} />
            </Field>
            <Field id={k("to")} text="Up to (£)">
              <input id={k("to")} name="c_priceTo" type="number" inputMode="decimal" min={0} step="any" defaultValue={penceToField(c.priceTo)} className={input} />
            </Field>
          </div>
          <Field id={k("unit")} text="Charged">
            <select id={k("unit")} name="c_priceUnit" defaultValue={c.priceUnit} className={input}>
              <option value="">Not yet collected</option>
              <option value="person">Per person</option>
              <option value="group">Per group</option>
            </select>
          </Field>
        </>
      );
    case "group":
      return (
        <Field id={k("cap")} text="Most people they can take">
          <input id={k("cap")} name="c_capacity" type="number" inputMode="numeric" min={0} max={999} defaultValue={c.capacity ?? ""} className={input} />
        </Field>
      );
    case "insurance":
      return (
        <>
          <Field id={k("ins")} text="Insurance">
            <select id={k("ins")} name="c_insuranceStatus" defaultValue={c.insuranceStatus} className={input}>
              <option value="unknown">Not confirmed</option>
              <option value="confirmed">Confirmed</option>
              <option value="expired">Expired</option>
            </select>
          </Field>
          <Field id={k("exp")} text="Ends on">
            <input id={k("exp")} name="c_insuranceExpiry" type="date" defaultValue={c.insuranceExpiry} className={input} />
          </Field>
        </>
      );
    case "medical":
      return (
        <>
          <Field id={k("acc")} text="Can they accommodate this?">
            <select id={k("acc")} name="c_access" defaultValue={sens.access} className={input}>
              <option value="">Not yet collected</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Not sure</option>
            </select>
          </Field>
          <Field id={k("notes")} text="Access notes">
            <input id={k("notes")} name="c_notes" defaultValue={sens.notes} maxLength={500} className={input} />
          </Field>
        </>
      );
  }
}

/** Rows whose coach side lives in the migration 0006 columns. */
const NEEDS_DETAIL: RowId[] = ["level", "age", "place", "dates", "budget", "medical"];

function RowBody({
  row, matchId, q, r, editable, hasDetail, cvName, medicalText, access,
}: {
  row: PairRow; matchId: string; q: string; r: PairResult; editable: boolean; hasDetail: boolean; cvName: string | null; medicalText?: string; access: { access: string; notes: string };
}) {
  const id = `pair-${row.id}`;
  const st = STATUS_STYLE[row.status];
  const hidden = (
    <>
      <input type="hidden" name="id" value={matchId} />
      <input type="hidden" name="q" value={q} />
      <input type="hidden" name="row" value={row.id} />
    </>
  );
  const canCv = Boolean(cvName) && (hasDetail || !NEEDS_DETAIL.includes(row.id));
  return (
    <>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className={`min-w-0 md:order-2 rounded-lg border px-3 py-3 ${st.box}`}>
          <p className="text-xs font-bold uppercase tracking-wide opacity-80">This row</p>
          <div className="mt-1"><StatusChip s={row.status} hand={row.byHand} /></div>
          <p className="mt-2 break-words text-sm font-semibold">{row.why}</p>
        </div>
        <div className="min-w-0 md:order-1">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Student{row.edited.student ? " (edited)" : ""}</p>
          <div className="mt-1"><Lines lines={row.id === "medical" && medicalText !== undefined ? [medicalText || "Nothing to report"] : row.student} /></div>
        </div>
        <div className="min-w-0 md:order-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Coach or club{row.edited.coach ? " (edited here)" : ""}</p>
          <div className="mt-1"><Lines lines={row.coach} /></div>
        </div>
      </div>
      {editable ? (
        <div className="mt-3 space-y-2">
          <details className="rounded-lg border border-slate-200 px-3">
            <summary className={summaryCls}>Edit this row</summary>
            <form action={savePairRowAction} className="space-y-4 pb-3">
              {hidden}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm font-extrabold text-[#0E2141]">Student</p>
                  {row.id === "medical" ? (
                    <Field id={`${id}-s-text`} text="What the student told us (private)">
                      <textarea id={`${id}-s-text`} name="s_text" rows={3} maxLength={1000} defaultValue={medicalText ?? ""} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base" />
                    </Field>
                  ) : (
                    <StudentFields row={row.id} id={id} r={r} />
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-extrabold text-[#0E2141]">Coach or club</p>
                  {row.id === "insurance" || cvName ? (
                    <CoachFields row={row.id} id={id} r={r} sens={access} />
                  ) : (
                    <p className="text-sm text-slate-600">Choose a club or coach first.</p>
                  )}
                </div>
              </div>
              <button type="submit" className={primary}>Save for this match</button>
              {canCv ? (
                <details className="rounded-lg border border-amber-300 bg-amber-50 px-3">
                  <summary className={summaryCls}>Also update {cvName}&apos;s CV entry…</summary>
                  <div className="space-y-2 pb-3">
                    <p className="text-sm text-slate-800">
                      This saves the coach side above to {cvName}&apos;s CV entry in the CV Bank, so it changes for every match. Student answers are not saved there.
                    </p>
                    <button type="submit" formAction={savePairRowToCvAction} className="flex min-h-11 w-full items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-bold text-white">
                      Yes, update the CV entry
                    </button>
                  </div>
                </details>
              ) : cvName && !hasDetail ? (
                <p className="text-sm text-slate-600">The coach details database update isn&apos;t applied here yet, so this row can only be saved for this match.</p>
              ) : null}
              <button type="submit" formAction={resetPairRowAction} className={secondary}>Reset this row to the booking and CV entry</button>
            </form>
          </details>
          <details className="rounded-lg border border-slate-200 px-3">
            <summary className={summaryCls}>Set the status by hand</summary>
            <form action={setPairStatusAction} className="space-y-2 pb-3">
              {hidden}
              <Field id={`${id}-status`} text="Status">
                <select id={`${id}-status`} name="status" defaultValue={row.byHand ? row.status : "auto"} className={input}>
                  <option value="auto">Work it out for me</option>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_WORD[s]}</option>)}
                </select>
              </Field>
              {row.id !== "medical" ? (
                <Field id={`${id}-reason`} text="One-line reason (needed to turn a Not met into Met)">
                  <input id={`${id}-reason`} name="reason" maxLength={200} className={input} />
                </Field>
              ) : null}
              <button type="submit" className={secondary}>Save status</button>
            </form>
          </details>
        </div>
      ) : null}
    </>
  );
}

export default function PairWindow({
  matchId, q, r, editable, hasDetail, cvName, medical, flash,
}: {
  matchId: string;
  q: string;
  r: PairResult;
  editable: boolean;
  hasDetail: boolean;
  cvName: string | null;
  medical: { text: string; access: string; notes: string };
  flash?: { text: string; bad?: boolean } | null;
}) {
  const blockedNames = r.blockers.map((b) => ROW_TITLE[b]);
  const hidden = (
    <>
      <input type="hidden" name="id" value={matchId} />
      <input type="hidden" name="q" value={q} />
    </>
  );
  return (
    <section id="pair" className={`${box} scroll-mt-4`} aria-labelledby="pair-h">
      <h2 id="pair-h" className="text-base font-extrabold text-[#0E2141]">Student and coach, side by side</h2>
      <p className="mt-1 text-sm text-slate-600">
        Answers come from the booking and the CV entry. You can edit either side. Prices shown are the club or coach&apos;s own charge. Nothing is sent.
      </p>
      {flash ? (
        <p role="status" className={`mt-3 rounded-lg border px-3 py-2 text-sm font-semibold ${flash.bad ? "border-red-200 bg-red-50 text-red-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}>
          {flash.text}
        </p>
      ) : null}
      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <PairSummary r={r} />
      </div>

      {r.blockers.length ? (
        <div id="pair-override" className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3">
          <p className="text-sm font-extrabold text-red-900">Mark as matched is blocked</p>
          <p className="mt-1 text-sm text-red-900">
            Not met: {blockedNames.join(", ")}. Fix the row, or record why you&apos;re going ahead anyway.
          </p>
          {editable ? (
            <form action={setPairOverrideAction} className="mt-2 space-y-2">
              {hidden}
              <Field id="pair-ov-reason" text="One-line reason">
                <input id="pair-ov-reason" name="reason" required maxLength={200} className={input} placeholder="e.g. Coach agreed by phone to take a 17-year-old" />
              </Field>
              <button type="submit" className="flex min-h-11 w-full items-center justify-center rounded-lg bg-red-800 px-4 text-sm font-bold text-white">
                Record the reason and allow it
              </button>
            </form>
          ) : null}
        </div>
      ) : r.overridden && r.override ? (
        <div id="pair-override" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p className="text-sm font-extrabold text-amber-900">Overridden by Matthew</p>
          <p className="mt-1 break-words text-sm text-amber-900">
            {r.override.rows.map((x) => ROW_TITLE[x]).join(", ")}: &ldquo;{r.override.reason}&rdquo;
          </p>
          {editable ? (
            <form action={clearPairOverrideAction} className="mt-2">
              {hidden}
              <button type="submit" className={secondary}>Remove the override</button>
            </form>
          ) : null}
        </div>
      ) : null}

      <ol className="mt-3 space-y-3">
        {r.rows.map((row, i) => {
          const blockingRow = BLOCKING.includes(row.id);
          const body = (
            <RowBody
              row={row} matchId={matchId} q={q} r={r} editable={editable} hasDetail={hasDetail} cvName={cvName}
              medicalText={row.id === "medical" ? medical.text : undefined}
              access={{ access: medical.access, notes: medical.notes }}
            />
          );
          if (row.id === "medical") {
            return (
              <li key={row.id} id={`pair-${row.id}`} className="scroll-mt-4 rounded-xl border border-slate-300 bg-white p-3">
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-base font-extrabold text-[#0E2141]">
                    <span>{i + 1}. {row.title} <span className="text-sm font-semibold text-slate-600">(private, tap to show)</span></span>
                  </summary>
                  {body}
                </details>
              </li>
            );
          }
          return (
            <li key={row.id} id={`pair-${row.id}`} className="scroll-mt-4 rounded-xl border border-slate-300 bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 text-base font-extrabold text-[#0E2141]">
                  {i + 1}. {row.title}
                  {blockingRow ? <span className="ml-2 text-xs font-bold uppercase tracking-wide text-slate-500">Can block Matched</span> : null}
                </h3>
              </div>
              {body}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
