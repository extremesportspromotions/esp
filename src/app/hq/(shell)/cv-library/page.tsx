import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { INSURANCE_LABEL, cvSportCounts, cvSportLabels, listCvs, type CvFilters } from "@/lib/hq/cvbank";
import { cvFilesReadable } from "@/lib/hq/cvFiles";
import { listOpenMatches } from "@/lib/hq/organiser";
import CvLibrary, { type LibCard, type LibGroup, type LibTarget } from "./CvLibrary";

export const dynamic = "force-dynamic";
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "CV Library – ESP HQ" } : {};
}

const FLASH: Record<string, (n: number, skip: number) => string> = {
  tag_added: (n, s) => `Tag added to ${n} ${n === 1 ? "CV" : "CVs"}.${s ? ` ${s} already had it.` : ""}`,
  tag_removed: (n, s) => `Tag removed from ${n} ${n === 1 ? "CV" : "CVs"}.${s ? ` ${s} didn't have it.` : ""}`,
  reviewed: (n) => `${n} marked as reviewed, kept for 24 more months.`,
  shortlisted: (n, s) => `${n} added to the shortlist.${s ? ` ${s} not added (already there, Do Not Use, or the match is closed).` : ""}`,
  deleted: (n) => `${n} ${n === 1 ? "CV" : "CVs"} deleted.`,
  confirm: () => "Nothing was deleted. Please tick the box to confirm.",
  none: () => "Nothing was selected, so nothing changed.",
};

export default async function CvLibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const sp = await searchParams;
  const sport = sp.sport === "none" || HQ_SPORTS.some((s) => s.id === sp.sport) ? (sp.sport as string) : "";
  const f: CvFilters = { q: "", sport, loc: "", tags: [], vetting: "", kind: "", due: false, near: null, miles: 25, sort: "name" };
  const [rows, sportCounts, matches] = await Promise.all([listCvs(f), cvSportCounts(), listOpenMatches()]);
  const filesOk = cvFilesReadable();

  // Only what the cards show. No email, phone or notes are sent to the page.
  const card = (r: (typeof rows)[number]): LibCard => ({
    id: r.id,
    name: r.name,
    kind: r.kind === "club" ? "Club" : "Coach",
    place: [r.town, r.region].filter(Boolean).join(", "),
    tags: r.tags,
    lead: r.vetting === "unvetted_lead",
    reviewDue: r.review_due,
    isTest: r.is_test,
    fileType: r.cv_file_path && filesOk ? (r.cv_file_type ?? "") : null,
    sports: cvSportLabels(r.sport_ids),
    quals: (r.qualifications || "").slice(0, 160),
    insurance: INSURANCE_LABEL[r.insurance_status],
    group: r.group_capacity,
  });
  const order = [...HQ_SPORTS.map((s) => ({ id: s.id, label: s.label })), { id: "none", label: "No sport set" }];
  const groups: LibGroup[] = order
    .map((o) => {
      const inGroup = rows.filter((r) => (o.id === "none" ? r.sport_ids.length === 0 : r.sport_ids.includes(o.id)));
      const dnu = inGroup.filter((r) => r.tags.includes("do_not_use")).length;
      return { id: o.id, label: o.label, live: inGroup.length - dnu, dnu, cards: inGroup.map(card) };
    })
    .filter((g) => g.cards.length > 0 && (!sport || sport === g.id));

  const countOf = (id: string) => {
    const c = sportCounts.bySport.find((x) => x.sport_id === id);
    return c ? c.total - c.dnu : 0;
  };
  const picker = [
    { id: "", label: "All", n: rows.length === 0 && !sport ? 0 : sportCounts.bySport.length === 0 && sportCounts.none === 0 ? 0 : undefined },
    ...HQ_SPORTS.map((s) => ({ id: s.id, label: s.label.split(",")[0].split(" & ")[0], n: countOf(s.id) })),
    { id: "none", label: "No sport set", n: sportCounts.none },
  ].filter((c) => c.id === "" || (c.n ?? 0) > 0 || c.id === sport);

  const targets: LibTarget[] = matches
    .filter((m) => m.status === "draft")
    .map((m) => ({ id: m.id, label: `${m.customer || "Booking"} · ${m.sport_label}${m.is_test ? " (Test data)" : ""}` }));
  const flash = sp.msg && FLASH[sp.msg] ? FLASH[sp.msg](Number(sp.n) || 0, Number(sp.skip) || 0) : null;

  return (
    <div className="space-y-4">
      <Link href="/hq#s2-cv-bank" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the CV Bank
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-xl font-extrabold text-[#0E2141]">CV Library</h1>
        <p className="mt-1 text-base text-slate-600">
          Every saved CV at a glance. Tap one to open its document. Press Select to tag, review, shortlist or delete several at once.
        </p>
        <CvLibrary
          groups={groups}
          picker={picker.map((p) => ({ id: p.id, label: p.label, n: p.n ?? rows.length }))}
          sport={sport}
          targets={targets}
          flash={flash}
          flashBad={sp.msg === "confirm" || sp.msg === "none"}
          total={rows.length}
        />
      </div>
    </div>
  );
}
