"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { TAGS, TAG_LABEL, TAG_STYLE, type CvTag } from "@/lib/hq/cvTags";
import CvThumb from "@/components/hq/CvThumb";
import { bulkDeleteAction, bulkReviewedAction, bulkShortlistAction, bulkTagAction } from "./actions";

export type LibCard = {
  id: string;
  name: string;
  kind: string;
  place: string;
  tags: CvTag[];
  lead: boolean;
  reviewDue: boolean;
  isTest: boolean;
  fileType: string | null; // null = no document (or documents not switched on)
  sports: string;
  quals: string;
  insurance: string;
  group: number | null;
};
export type LibGroup = { id: string; label: string; live: number; dnu: number; cards: LibCard[] };
export type LibTarget = { id: string; label: string };

const chip = (on: boolean) =>
  `flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-bold ${
    on ? "border-[#0E2141] bg-[#0E2141] text-white" : "border-slate-300 bg-white text-[#0E2141] hover:border-[#C9A96A]"
  }`;
const sheetBtn =
  "flex min-h-11 w-full items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-2 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A] disabled:opacity-50";

type Panel = null | "tag" | "review" | "shortlist" | "delete";

export default function CvLibrary({
  groups,
  picker,
  sport,
  targets,
  flash,
  flashBad,
  total,
}: {
  groups: LibGroup[];
  picker: { id: string; label: string; n: number }[];
  sport: string;
  targets: LibTarget[];
  flash: string | null;
  flashBad: boolean;
  total: number;
}) {
  const [select, setSelect] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [panel, setPanel] = useState<Panel>(null);
  const allIds = useMemo(() => [...new Set(groups.flatMap((g) => g.cards.map((c) => c.id)))], [groups]);
  const n = picked.size;
  const plural = (k: number) => `${k} ${k === 1 ? "CV" : "CVs"}`;

  const toggle = (id: string) =>
    setPicked((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const leave = () => {
    setSelect(false);
    setPicked(new Set());
    setPanel(null);
  };
  const open = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));

  return (
    <form className={select ? "pb-40" : ""}>
      <input type="hidden" name="sport" value={sport} />
      {[...picked].map((id) => (
        <input key={id} type="hidden" name="ids" value={id} />
      ))}

      {flash ? (
        <p role="status" className={`mt-3 rounded-lg border px-3 py-2 text-sm ${flashBad ? "border-amber-200 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}>
          {flash}
        </p>
      ) : null}

      <nav aria-label="Pick a sport" className="mt-4 flex flex-wrap gap-2">
        {picker.map((p) => (
          <Link
            key={p.id || "all"}
            href={p.id ? `/hq/cv-library?sport=${p.id}` : "/hq/cv-library"}
            aria-pressed={sport === p.id}
            className={chip(sport === p.id)}
          >
            {p.label}
            <span className={`rounded-full px-1.5 text-xs ${sport === p.id ? "bg-white/20" : "bg-slate-100"}`}>{p.n}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">{total === 0 ? "Nothing to show." : `${total} ${total === 1 ? "CV" : "CVs"}`}</p>
        {select ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setPicked(new Set(allIds))} className={chip(false)}>Select all shown</button>
            <button type="button" onClick={() => setPicked(new Set())} className={chip(false)}>Clear</button>
            <button type="button" onClick={leave} className="flex min-h-11 items-center rounded-lg bg-[#0E2141] px-4 text-sm font-bold text-[#C9A96A]">Done</button>
          </div>
        ) : total > 0 ? (
          <button type="button" onClick={() => setSelect(true)} className="flex min-h-11 items-center rounded-lg bg-[#0E2141] px-4 text-sm font-bold text-[#C9A96A]">
            Select
          </button>
        ) : null}
      </div>

      {total === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
          <p className="text-base font-bold text-[#0E2141]">No CVs here yet.</p>
          <p className="mt-1 text-base text-slate-600">Add a CV in the CV Bank and it will show here.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-6">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`lib-${g.id}`}>
              <h2 id={`lib-${g.id}`} className="text-base font-extrabold text-[#0E2141]">
                {g.label}, {g.live}
                {g.dnu ? <span className="text-sm font-semibold text-slate-600"> (+{g.dnu} Do Not Use)</span> : null}
              </h2>
              <ul className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {g.cards.map((c) => (
                  <Card key={`${g.id}-${c.id}`} c={c} select={select} on={picked.has(c.id)} onToggle={() => toggle(c.id)} />
                ))}
              </ul>
            </section>
          ))}
          <p className="text-xs text-slate-500">An entry that covers several sports shows under each of them. Do Not Use entries are counted separately.</p>
        </div>
      )}

      {select ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-300 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.12)]" role="region" aria-label="Actions for the selected CVs">
          <div className="mx-auto w-full max-w-[1100px] space-y-2 px-3 py-3">
            {panel === "tag" ? (
              <div className="grid grid-cols-2 gap-2" aria-label="Add or remove a tag">
                {TAGS.map((t) => (
                  <div key={t} className="contents">
                    <button type="submit" formAction={bulkTagAction.bind(null, `add:${t}`)} disabled={n === 0} className={sheetBtn}>+ {TAG_LABEL[t]}</button>
                    <button type="submit" formAction={bulkTagAction.bind(null, `remove:${t}`)} disabled={n === 0} className={sheetBtn}>Remove {TAG_LABEL[t]}</button>
                  </div>
                ))}
              </div>
            ) : null}
            {panel === "review" ? (
              <div className="space-y-2">
                <p className="text-sm text-slate-700">Mark {plural(n)} as reviewed? Each is kept for 24 more months from today.</p>
                <button type="submit" formAction={bulkReviewedAction} disabled={n === 0} className={sheetBtn}>Mark {plural(n)} reviewed</button>
              </div>
            ) : null}
            {panel === "shortlist" ? (
              <div className="space-y-2">
                {targets.length === 0 ? (
                  <p className="text-sm text-slate-700">There are no open matches yet. Start a match in the Organiser first, then come back.</p>
                ) : (
                  <>
                    <label htmlFor="match" className="block text-sm font-bold text-[#0E2141]">Shortlist for which match?</label>
                    <select id="match" name="match" defaultValue="" className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base">
                      <option value="" disabled>Choose a match</option>
                      {targets.map((t) => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                    <button type="submit" formAction={bulkShortlistAction} disabled={n === 0} className={sheetBtn}>Add {plural(n)} to the shortlist</button>
                    <p className="text-xs text-slate-600">Do Not Use entries are never added. Nothing is sent to the clubs.</p>
                  </>
                )}
              </div>
            ) : null}
            {panel === "delete" ? (
              <div role="alertdialog" aria-labelledby="del-h" className="space-y-2 rounded-lg border border-red-300 bg-red-50 p-3">
                <p id="del-h" className="text-base font-extrabold text-red-900">Delete {plural(n)} for good?</p>
                <p className="text-sm text-red-900">This removes each entry, its private notes and its CV file. It can&apos;t be undone.</p>
                <input type="hidden" name="count" value={n} />
                <label className="flex min-h-11 items-center gap-3 text-base text-red-900">
                  <input type="checkbox" name="confirm" required className="h-6 w-6 shrink-0" /> Yes, delete {plural(n)} for good
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setPanel(null)} className={sheetBtn}>Cancel</button>
                  <button type="submit" formAction={bulkDeleteAction} disabled={n === 0} className="flex min-h-11 w-full items-center justify-center rounded-lg border border-red-400 bg-red-700 px-2 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50">
                    Delete {plural(n)}
                  </button>
                </div>
              </div>
            ) : null}
            <p className="text-sm font-bold text-[#0E2141]" aria-live="polite">{n === 0 ? "Tap CVs to select them" : `${plural(n)} selected`}</p>
            <div className="grid grid-cols-4 gap-2">
              <button type="button" onClick={() => open("tag")} aria-pressed={panel === "tag"} disabled={n === 0} className={sheetBtn}>Tag</button>
              <button type="button" onClick={() => open("review")} aria-pressed={panel === "review"} disabled={n === 0} className={sheetBtn}>Reviewed</button>
              <button type="button" onClick={() => open("shortlist")} aria-pressed={panel === "shortlist"} disabled={n === 0} className={sheetBtn}>Shortlist</button>
              <button type="button" onClick={() => open("delete")} aria-pressed={panel === "delete"} disabled={n === 0} className="flex min-h-11 w-full items-center justify-center rounded-lg border border-red-300 bg-white px-2 text-sm font-bold text-red-800 hover:bg-red-50 disabled:opacity-50">Delete</button>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}

function Card({ c, select, on, onToggle }: { c: LibCard; select: boolean; on: boolean; onToggle: () => void }) {
  const dnu = c.tags.includes("do_not_use");
  return (
    <li
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-white shadow-sm ${on ? "border-[#0E2141] ring-2 ring-[#0E2141]" : dnu ? "border-red-200 opacity-70 grayscale-[40%]" : "border-slate-200"}`}
    >
      {c.fileType !== null ? (
        <CvThumb id={c.id} type={c.fileType} label={`First page of the CV for ${c.name}`} />
      ) : (
        <div className="flex aspect-[3/4] w-full flex-col gap-1.5 overflow-hidden rounded-t-xl bg-slate-50 p-3 text-xs text-slate-700">
          <p className="text-[0.7rem] font-extrabold uppercase tracking-wide text-slate-500">No document saved</p>
          <p className="font-semibold text-slate-900">{c.sports}</p>
          <p className="line-clamp-4 break-words">{c.quals || "No qualifications given"}</p>
          <p>Insurance: {c.insurance}</p>
          <p>{c.group ? `Groups up to ${c.group}` : "Group size not given"}</p>
          <p className="mt-auto font-semibold text-[#0E2141]">{select ? "" : "Tap to open the details"}</p>
        </div>
      )}
      {select ? (
        <span
          aria-hidden
          className={`absolute left-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-base font-extrabold shadow ${on ? "border-[#0E2141] bg-[#0E2141] text-white" : "border-white bg-white/90 text-transparent"}`}
        >
          ✓
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
        {select ? (
          <span className="flex min-h-11 items-center break-words text-sm font-extrabold leading-snug text-[#0E2141]">{c.name}</span>
        ) : (
          <Link
            href={`/hq/cv-bank/${c.id}`}
            className="relative z-10 -mx-1 flex min-h-11 items-center break-words px-1 text-sm font-extrabold leading-snug text-[#0E2141] underline-offset-2 hover:underline"
          >
            {c.name}
          </Link>
        )}
        <p className="break-words text-xs text-slate-600">{c.place || "Place not given"}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {c.tags.map((t) => (
            <span key={t} className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold ${TAG_STYLE[t]}`}>{TAG_LABEL[t]}</span>
          ))}
          {c.lead ? <span className="inline-flex items-center rounded-full border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-900">Lead, not vetted</span> : null}
          {c.reviewDue ? <span className="inline-flex items-center rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-bold text-red-800">Review due</span> : null}
          {c.isTest ? <span className="inline-flex items-center rounded-full border border-violet-300 bg-violet-50 px-2 py-0.5 text-xs font-bold text-violet-800">Test data</span> : null}
        </div>
      </div>
      {select ? (
        <button type="button" onClick={onToggle} aria-pressed={on} aria-label={`${on ? "Deselect" : "Select"} ${c.name}`} className="absolute inset-0 z-0" />
      ) : c.fileType !== null ? (
        <a href={`/hq/cv-bank/${c.id}/file`} target="_blank" rel="noopener" className="absolute inset-0 z-0" aria-label={`Open the CV document for ${c.name}`} />
      ) : (
        <Link href={`/hq/cv-bank/${c.id}`} className="absolute inset-0 z-0" aria-label={`Open the details for ${c.name}`} />
      )}
    </li>
  );
}
