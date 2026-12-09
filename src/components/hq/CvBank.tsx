import Link from "next/link";
import { dbConfigured } from "@/lib/db";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import {
  KIND_LABEL,
  TAGS,
  TAG_LABEL,
  cvCounts,
  cvSportCounts,
  cvSportLabels,
  geocode,
  listCvs,
  type CvFilters,
  type CvKind,
  type CvRow,
  type CvSort,
  type CvTag,
  type Vetting,
} from "@/lib/hq/cvbank";
import { ago, ukDay } from "@/lib/hq/format";
import { addTestDataAction, markUsedAction, toggleTagAction } from "@/app/hq/(shell)/cv-bank/actions";
import { TestBadge } from "./Badges";
import CopyContact from "./CopyContact";
import { InsuranceBadge, LeadBadge, TAG_STYLE } from "./CvBadges";

export type CvParams = {
  cq?: string;
  csport?: string;
  cloc?: string;
  ctags?: string;
  cvet?: string;
  ckind?: string;
  cdue?: string;
  cnear?: string;
  cmiles?: string;
  csort?: string;
  cgroup?: string;
  cv?: string;
};

const MILES = [10, 25, 50, 100];
const SORTS: { id: CvSort; label: string }[] = [
  { id: "name", label: "Name A to Z" },
  { id: "recent", label: "Newest first" },
  { id: "used", label: "Last used first" },
  { id: "near", label: "Nearest first" },
];

const field = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const btn =
  "flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/30 bg-white px-2 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]";

export default async function CvBank({ params }: { params: CvParams }) {
  if (!dbConfigured()) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-base text-amber-900">
        <p className="font-bold">The database isn&apos;t connected yet.</p>
      </div>
    );
  }

  const tags = (params.ctags ?? "").split(",").filter((t): t is CvTag => TAGS.includes(t as CvTag));
  const nearText = (params.cnear ?? "").trim().slice(0, 60);
  const miles = MILES.includes(Number(params.cmiles)) ? Number(params.cmiles) : 25;
  const near = nearText ? await geocode(nearText) : null;
  const sortIn = SORTS.some((s) => s.id === params.csort) ? (params.csort as CvSort) : "name";
  const f: CvFilters = {
    q: (params.cq ?? "").trim().slice(0, 80),
    sport: HQ_SPORTS.some((s) => s.id === params.csport) || params.csport === "none" ? (params.csport as string) : "",
    loc: (params.cloc ?? "").trim().slice(0, 60),
    tags,
    vetting: params.cvet === "vetted_cv" || params.cvet === "unvetted_lead" ? (params.cvet as Vetting) : "",
    kind: params.ckind === "club" || params.ckind === "coach" ? (params.ckind as CvKind) : "",
    due: params.cdue === "1",
    near,
    miles,
    sort: sortIn === "near" && !near ? "name" : sortIn,
  };
  const [rows, counts, sportCounts] = await Promise.all([listCvs(f), cvCounts(), cvSportCounts()]);
  const grouped = params.cgroup === "1";
  const filtering = !!(f.q || f.sport || f.loc || f.tags.length || f.vetting || f.kind || f.due || nearText);
  const isPreview = process.env.VERCEL_ENV === "preview";
  const moreCount = [f.loc, nearText, f.kind, f.vetting, sortIn !== "name" ? sortIn : ""].filter(Boolean).length;
  const moreOpen = moreCount > 0;

  // Builds a list link keeping the other filters. Contact details and notes never go in the address.
  const base = (): URLSearchParams => {
    const u = new URLSearchParams();
    if (f.q) u.set("cq", f.q);
    if (f.sport) u.set("csport", f.sport);
    if (f.loc) u.set("cloc", f.loc);
    if (f.tags.length) u.set("ctags", f.tags.join(","));
    if (f.vetting) u.set("cvet", f.vetting);
    if (f.kind) u.set("ckind", f.kind);
    if (f.due) u.set("cdue", "1");
    if (nearText) u.set("cnear", nearText);
    if (nearText) u.set("cmiles", String(miles));
    if (sortIn !== "name") u.set("csort", sortIn);
    if (grouped) u.set("cgroup", "1");
    return u;
  };
  const href = (u: URLSearchParams) => {
    const s = u.toString();
    return `/hq${s ? `?${s}` : ""}#s2-cv-bank`;
  };
  const tagHref = (t: CvTag) => {
    const u = base();
    const next = f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t];
    if (next.length) u.set("ctags", next.join(","));
    else u.delete("ctags");
    return href(u);
  };
  const dueHref = () => {
    const u = base();
    if (f.due) u.delete("cdue");
    else u.set("cdue", "1");
    return href(u);
  };
  const sportHref = (id: string) => {
    const u = base();
    if (f.sport === id) u.delete("csport");
    else u.set("csport", id);
    return href(u);
  };
  const groupHref = () => {
    const u = base();
    if (grouped) u.delete("cgroup");
    else u.set("cgroup", "1");
    return href(u);
  };
  const countOf = (id: string) => sportCounts.bySport.find((c) => c.sport_id === id);
  const sportChips = [
    ...HQ_SPORTS.map((sp) => ({ id: sp.id, label: sp.label, n: (countOf(sp.id)?.total ?? 0) - (countOf(sp.id)?.dnu ?? 0) })),
    { id: "none", label: "No sport set", n: sportCounts.none },
  ].filter((c) => c.n > 0 || c.id === f.sport);
  const here = href(base());
  const chip = (on: boolean) =>
    `flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-bold ${
      on ? "border-[#0E2141] bg-[#0E2141] text-white" : "border-slate-300 bg-white text-[#0E2141] hover:border-[#C9A96A]"
    }`;

  const card = (r: CvRow, k: string) => {
    const dnu = r.tags.includes("do_not_use");
    const contact = [r.contact_person ? `${r.name} (${r.contact_person})` : r.name, r.email, r.phone].filter(Boolean).join("\n");
    const due = r.review_due;
    return (
      <li
        key={k}
        className={`rounded-xl border bg-white p-4 shadow-sm ${dnu ? "border-red-200 opacity-70 grayscale-[40%]" : "border-slate-200"}`}
      >
        <div className="flex items-start justify-between gap-2">
          <Link href={`/hq/cv-bank/${r.id}`} className="min-w-0 break-words text-lg font-extrabold text-[#0E2141] hover:underline">
            {r.name}
          </Link>
          <span className="shrink-0 text-xs font-semibold text-slate-500">{KIND_LABEL[r.kind]}</span>
        </div>
        <p className="mt-0.5 text-sm font-semibold text-slate-700">{cvSportLabels(r.sport_ids)}</p>
        <p className="text-sm text-slate-600">
          {[r.town, r.region].filter(Boolean).join(", ") || "Place not given"}
          {r.miles != null ? ` · ${r.miles < 1 ? "under 1" : Math.round(r.miles)} miles away` : ""}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <InsuranceBadge r={r} />
          {r.vetting === "unvetted_lead" ? <LeadBadge /> : null}
          {due ? <span className="inline-flex items-center rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-800">Review due</span> : null}
          {r.is_test ? <TestBadge /> : null}
        </div>
        <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-slate-500">Qualifications</dt>
          <dd className="line-clamp-2 break-words text-slate-900">{r.qualifications || "Not given"}</dd>
          <dt className="text-slate-500">Group size</dt>
          <dd className="text-slate-900">{r.group_capacity ? `Up to ${r.group_capacity}` : "Not given"}</dd>
          <dt className="text-slate-500">Used</dt>
          <dd className="text-slate-900">{r.times_used ? `${r.times_used}×, last ${ago(r.last_used_at!)}` : "Not yet"}</dd>
          {r.latest_note ? (
            <>
              <dt className="text-slate-500">Latest note</dt>
              <dd className="line-clamp-2 break-words text-slate-900">{r.latest_note}</dd>
            </>
          ) : null}
          {f.due ? (
            <>
              <dt className="text-slate-500">Review by</dt>
              <dd className="font-semibold text-red-800">{ukDay(r.review_by)}</dd>
            </>
          ) : null}
        </dl>
        <details className="mt-3 rounded-lg bg-slate-50 px-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-[#0E2141]">Show contact</summary>
          <div className="space-y-1 pb-3 text-sm">
            {r.contact_person ? <p>{r.contact_person}</p> : null}
            {r.email ? (
              <p className="break-all"><a className="font-semibold text-[#0E2141] underline" href={`mailto:${r.email}`}>{r.email}</a></p>
            ) : null}
            {r.phone ? (
              <p><a className="font-semibold text-[#0E2141] underline" href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a></p>
            ) : null}
            {!r.email && !r.phone ? <p className="text-slate-500">No contact details saved.</p> : null}
          </div>
        </details>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href={`/hq/cv-bank/${r.id}`} className={btn}>View full CV</Link>
          <CopyContact id={r.id} text={contact} className={btn} />
          <form action={markUsedAction}>
            <input type="hidden" name="id" value={r.id} />
            <button type="submit" className={`${btn} w-full`}>Mark as used</button>
          </form>
          <Link href={`/hq/cv-bank/${r.id}#notes`} className={btn}>Add private note</Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Tags: tap to switch on or off">
          {TAGS.map((t) => {
            const on = r.tags.includes(t);
            return (
              <form key={t} action={toggleTagAction}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="tag" value={t} />
                <input type="hidden" name="on" value={on ? "0" : "1"} />
                <input type="hidden" name="back" value={here} />
                <button
                  type="submit"
                  aria-pressed={on}
                  className={`min-h-11 rounded-full border px-3 text-xs font-bold ${on ? TAG_STYLE[t] : "border-dashed border-slate-300 bg-white text-slate-600"}`}
                >
                  {on ? "✓ " : "+ "}
                  {TAG_LABEL[t]}
                </button>
              </form>
            );
          })}
        </div>
      </li>
    );
  };
  // Grouped view: each sport with the entries that cover it. Built from the rows already loaded, so it follows the filters.
  const groups = (() => {
    if (!grouped) return [] as { id: string; label: string; rows: CvRow[]; live: number; vetted: number; leads: number; dnu: number }[];
    const order = [...HQ_SPORTS.map((sp) => ({ id: sp.id, label: sp.label })), { id: "none", label: "No sport set" }];
    return order
      .map((o) => {
        const inGroup = rows.filter((r) => (o.id === "none" ? r.sport_ids.length === 0 : r.sport_ids.includes(o.id)));
        const dnu = inGroup.filter((r) => r.tags.includes("do_not_use")).length;
        return {
          ...o,
          rows: inGroup,
          live: inGroup.length - dnu,
          vetted: inGroup.filter((r) => r.vetting === "vetted_cv" && !r.tags.includes("do_not_use")).length,
          leads: inGroup.filter((r) => r.vetting === "unvetted_lead" && !r.tags.includes("do_not_use")).length,
          dnu,
        };
      })
      .filter((g) => g.rows.length > 0 && (!f.sport || f.sport === g.id));
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base text-slate-700">
          {counts.total === 0 ? "No entries yet." : `${counts.total} ${counts.total === 1 ? "entry" : "entries"}`}
        </p>
        <div className="flex gap-2">
          {counts.total > 0 ? (
            // A file download from a route handler, not a page: a plain link is right here.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href="/hq/cv-bank/export" className={`${btn} px-3`}>
              Download CSV
            </a>
          ) : null}
          <Link href="/hq/cv-library" className={`${btn} px-3`}>
            CV Library
          </Link>
          <Link href="/hq/cv-bank/new" className="flex min-h-11 items-center rounded-lg bg-[#0E2141] px-3 text-sm font-bold text-[#C9A96A] hover:bg-[#0E2141]/90">
            Add a CV
          </Link>
        </div>
      </div>

      {params.cv === "deleted" ? (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Entry deleted for good.
        </p>
      ) : null}

      {isPreview && counts.test === 0 ? (
        <form action={addTestDataAction} className="rounded-lg border border-dashed border-violet-300 bg-violet-50 px-3 py-2">
          <p className="text-sm text-violet-900">Preview only. This button is not on the live site.</p>
          <button type="submit" className="mt-2 min-h-11 rounded-lg border border-violet-300 bg-white px-3 text-sm font-bold text-violet-900">
            Add a few fake Test data entries
          </button>
        </form>
      ) : null}

      {counts.total > 0 ? (
        <section aria-label="Sports" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#0E2141]">By sport</h3>
            <Link href={groupHref()} aria-pressed={grouped} className={chip(grouped)}>
              {grouped ? "Grouped by sport" : "Group by sport"}
            </Link>
          </div>
          <nav aria-label="Filter by sport" className="flex flex-wrap gap-2">
            <Link href={href((() => { const u = base(); u.delete("csport"); return u; })())} aria-pressed={!f.sport} className={chip(!f.sport)}>
              All
              <span className={`rounded-full px-1.5 text-xs ${!f.sport ? "bg-white/20" : "bg-slate-100"}`}>{counts.total}</span>
            </Link>
            {sportChips.map((c) => (
              <Link key={c.id} href={sportHref(c.id)} aria-pressed={f.sport === c.id} className={`${chip(f.sport === c.id)}`}>
                {c.label.split(",")[0].split(" & ")[0]}
                <span className={`rounded-full px-1.5 text-xs ${f.sport === c.id ? "bg-white/20" : "bg-slate-100"}`}>{c.n}</span>
              </Link>
            ))}
          </nav>
          <p className="text-xs text-slate-500">
            Counts leave out Do Not Use entries. An entry that covers several sports is counted under each.
          </p>
        </section>
      ) : null}

      <nav aria-label="Filter by tag" className="flex flex-wrap gap-2">
        {TAGS.map((t) => (
          <Link key={t} href={tagHref(t)} aria-pressed={f.tags.includes(t)} className={chip(f.tags.includes(t))}>
            {TAG_LABEL[t]}
          </Link>
        ))}
        <Link href={dueHref()} aria-pressed={f.due} className={chip(f.due)}>
          Review due
          <span className={`rounded-full px-1.5 text-xs ${f.due ? "bg-white/20" : "bg-slate-100"}`}>{counts.due}</span>
        </Link>
      </nav>

      <form action="/hq#s2-cv-bank" method="get" className="grid gap-2 sm:grid-cols-[1fr_14rem]">
        {f.tags.length ? <input type="hidden" name="ctags" value={f.tags.join(",")} /> : null}
        {f.due ? <input type="hidden" name="cdue" value="1" /> : null}
        <label className="sr-only" htmlFor="cv-q">Search name, town or notes</label>
        <input id="cv-q" name="cq" defaultValue={f.q} placeholder="Search name, town or notes" autoComplete="off" className={field} />
        <label className="sr-only" htmlFor="cv-sport">Sport</label>
        <select id="cv-sport" name="csport" defaultValue={f.sport} className={field}>
          <option value="">All sports</option>
          {HQ_SPORTS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <details className="rounded-lg border border-slate-200 bg-slate-50 px-3 sm:col-span-2" open={moreOpen}>
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-[#0E2141]">
            More filters{moreCount ? ` (${moreCount} on)` : ""}
          </summary>
          <div className="grid gap-2 pb-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-loc">Town or region</label>
              <input id="cv-loc" name="cloc" defaultValue={f.loc} placeholder="e.g. Hinton" autoComplete="off" className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-near">Near a postcode or town</label>
              <input id="cv-near" name="cnear" defaultValue={nearText} placeholder="e.g. NN13 or Brackley" autoComplete="off" className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-miles">Distance</label>
              <select id="cv-miles" name="cmiles" defaultValue={String(miles)} className={field}>
                {MILES.map((m) => (
                  <option key={m} value={m}>Within {m} miles</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-sort">Order</label>
              <select id="cv-sort" name="csort" defaultValue={sortIn} className={field}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-kind">Club or coach</label>
              <select id="cv-kind" name="ckind" defaultValue={f.kind} className={field}>
                <option value="">Both</option>
                <option value="club">Clubs</option>
                <option value="coach">Coaches</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0E2141]" htmlFor="cv-vet">Vetted or lead</label>
              <select id="cv-vet" name="cvet" defaultValue={f.vetting} className={field}>
                <option value="">Both</option>
                <option value="vetted_cv">Vetted CVs only</option>
                <option value="unvetted_lead">Leads only</option>
              </select>
            </div>
            <p className="text-sm text-slate-600 sm:col-span-2 sm:self-end">For &ldquo;Near&rdquo;, only the postcode or town is looked up, nothing else.</p>
          </div>
        </details>
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:flex">
          <button type="submit" className="min-h-11 rounded-lg bg-[#C9A96A] px-6 text-base font-bold text-[#0E2141]">Search</button>
          <Link href="/hq#s2-cv-bank" className={`${btn} px-6 text-base`}>Clear</Link>
        </div>
      </form>

      {nearText && !near ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Couldn&apos;t find that postcode or town. Try a full postcode, or use the Town or region box instead.
        </p>
      ) : null}

      {f.due ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Entries with no contact for 24 months. Nothing is deleted automatically. They&apos;re also on the{" "}
          <Link href="/hq/due" className="font-bold text-[#0E2141] underline">monthly due for deletion list</Link>.
        </p>
      ) : null}

      {filtering && rows.length ? (
        <p className="text-sm font-semibold text-slate-700" id="cv-results">
          Showing {rows.length} of {counts.total}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
          <p className="text-base font-bold text-[#0E2141]">{filtering ? "Nothing matches." : "Your CV Bank is empty."}</p>
          <p className="mt-1 text-base text-slate-600">
            {filtering ? "Try another filter or clear the search." : "Add the clubs and coaches you've met or checked, and they'll be ready to pick from."}
          </p>
        </div>
      ) : (
        grouped ? (
          <div className="space-y-6">
            {groups.map((g) => (
              <section key={g.id} aria-labelledby={`grp-${g.id}`}>
                <h3 id={`grp-${g.id}`} className="text-base font-extrabold text-[#0E2141]">
                  {g.label}, {g.live}
                  <span className="text-sm font-semibold text-slate-600">
                    {" "}({[g.vetted ? `${g.vetted} vetted` : "", g.leads ? `${g.leads} ${g.leads === 1 ? "lead" : "leads"}` : "", g.dnu ? `${g.dnu} Do Not Use` : ""].filter(Boolean).join(", ") || "none vetted yet"})
                  </span>
                </h3>
                <ul className="mt-2 grid gap-3 lg:grid-cols-2">{g.rows.map((r) => card(r, `${g.id}-${r.id}`))}</ul>
              </section>
            ))}
            <p className="text-xs text-slate-500">An entry that covers several sports shows under each of them.</p>
          </div>
        ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {rows.map((r) => card(r, r.id))}
        </ul>
        )
      )}
    </div>
  );
}
