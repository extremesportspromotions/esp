"use client";

import Link from "next/link";
import GuideCard from "./GuideCard";
import { useSearchParams } from "next/navigation";
import { sports } from "@/data/sports";
import {
  GENERAL_SPORT,
  GUIDE_CATEGORIES,
  categoryFromSlug,
  categorySlug,
  sportName,
  type GuideSummary,
} from "@/data/guides-meta";

const ALL = "all";
/** Shelf groups, in the order a tidy library should read. */
const SHELF_GROUPS = [
  "Getting started",
  "Qualifications",
  "Competitions",
  "Safety",
  "Gear",
  "How-to",
  "Club reviews",
  "Stories",
  "News",
] as const;

type ShelfGroup = (typeof SHELF_GROUPS)[number];

function isCompetition(guide: GuideSummary): boolean {
  return /\bcompetitions?\b/i.test(guide.title) || guide.slug === "british-competitions-2027";
}

function isQualification(guide: GuideSummary): boolean {
  if (isCompetition(guide)) return false;
  return /\b(licence|licences|rating|ratings|qualification|qualifications|instructor|instructors|coach(?:ing|es)?|level [1-4]|levels [1-4]|award|leaders?)\b/i.test(
    guide.title,
  );
}

/** Place a guide on its shelf using the official category, plus title cues for qualifications and competitions. */
function shelfGroup(guide: GuideSummary): ShelfGroup {
  if (guide.category === "Getting started") return "Getting started";
  if (isQualification(guide)) return "Qualifications";
  if (isCompetition(guide)) return "Competitions";
  if (guide.category === "Safety") return "Safety";
  if (guide.category === "Gear") return "Gear";
  if (guide.category === "How-to") return "How-to";
  if (guide.category === "Club reviews") return "Club reviews";
  if (guide.category === "Stories") return "Stories";
  if (guide.category === "News") return "News";
  return "How-to";
}

function sortOnShelf(a: GuideSummary, b: GuideSummary): number {
  const ga = SHELF_GROUPS.indexOf(shelfGroup(a));
  const gb = SHELF_GROUPS.indexOf(shelfGroup(b));
  return ga - gb || a.title.localeCompare(b.title);
}

const SPORT_ORDER = [...sports.map((s) => s.id), GENERAL_SPORT];

type Shelf = { id: string; name: string; guides: GuideSummary[] };

function shelvesFor(guides: GuideSummary[]): Shelf[] {
  return SPORT_ORDER.flatMap((id) => {
    const items = guides.filter((g) => g.sport === id).sort(sortOnShelf);
    return items.length ? [{ id, name: sportName(id), guides: items }] : [];
  });
}

function buildHref(category: string) {
  return category === ALL ? "/guides/library" : `/guides/library?category=${category}`;
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF] ${
        active ? "bg-[#2F7BFF] text-white" : "bg-[#1A1A1A]/10 text-[#1A1A1A]/85 hover:bg-[#1A1A1A]/15"
      }`}
    >
      {children}
    </Link>
  );
}

export default function GuidesLibrary({ guides }: { guides: GuideSummary[] }) {
  const params = useSearchParams();
  return <GuidesLibraryView guides={guides} category={params.get("category") ?? ALL} />;
}

export function GuidesLibraryView({ guides, category }: { guides: GuideSummary[]; category: string }) {
  const categoryName = category === ALL ? undefined : categoryFromSlug(category);
  const activeCategory = categoryName ? category : ALL;

  const filtered = categoryName ? guides.filter((g) => g.category === categoryName) : guides;
  const shelves = shelvesFor(filtered);

  return (
    <div>
      <div className="rounded-2xl border border-[#1A1A1A]/10 bg-surface/60 p-4 sm:p-5">
        <p id="library-category-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1A1A1A]/55">
          Category
        </p>
        <nav aria-labelledby="library-category-label" className="-mx-1 flex flex-wrap gap-2 px-1">
          <Chip href={buildHref(ALL)} active={activeCategory === ALL}>
            All categories
          </Chip>
          {GUIDE_CATEGORIES.map((c) => (
            <Chip key={c} href={buildHref(categorySlug(c))} active={activeCategory === categorySlug(c)}>
              {c}
            </Chip>
          ))}
        </nav>
      </div>

      {shelves.length > 0 ? (
        <>
          <nav aria-label="Jump to a sport" className="mt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#1A1A1A]/55">Jump to a sport</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-2">
              {shelves.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#shelf-${s.id}`}
                    className="text-sm font-medium text-[#1A1A1A] underline-offset-2 hover:text-[#2F7BFF] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
                  >
                    {s.name}
                    <span className="ml-1 text-[#1A1A1A]/50">{s.guides.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-6 text-sm text-[#1A1A1A]/60" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "guide" : "guides"}
            {categoryName ? ` in ${categoryName}` : ""}
          </p>

          <div className="mt-10 space-y-16 sm:space-y-24">
            {shelves.map((shelf) => (
              <ShelfSection key={shelf.id} shelf={shelf} />
            ))}
          </div>
        </>
      ) : (
        <p className="mt-8 text-[#1A1A1A]/60">No guides in that category yet. Try another category, or view all guides.</p>
      )}
    </div>
  );
}

function ShelfSection({ shelf }: { shelf: Shelf }) {
  const groups: { name: ShelfGroup; guides: GuideSummary[] }[] = [];
  for (const name of SHELF_GROUPS) {
    const items = shelf.guides.filter((g) => shelfGroup(g) === name);
    if (items.length) groups.push({ name, guides: items });
  }

  return (
    <section id={`shelf-${shelf.id}`} aria-labelledby={`shelf-heading-${shelf.id}`} className="scroll-mt-24">
      <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-[#1A1A1A]/15 pb-2">
        <h2 id={`shelf-heading-${shelf.id}`} className="font-display text-2xl font-bold text-[#1A1A1A] sm:text-3xl">
          {shelf.name}
        </h2>
        <p className="shrink-0 text-sm text-[#1A1A1A]/60">
          {shelf.guides.length} {shelf.guides.length === 1 ? "guide" : "guides"}
        </p>
      </div>
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.name}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2F7BFF]">{group.name}</p>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {group.guides.map((g, i) => {
                // On a 2-column phone grid, a leftover last card spans the full row so no gap is left.
                const wideOnPhone = group.guides.length % 2 === 1 && i === group.guides.length - 1;
                return (
                  <li key={g.slug} className={wideOnPhone ? "max-lg:col-span-2" : undefined}>
                    <GuideCard
                      guide={g}
                      sizes={
                        wideOnPhone
                          ? "(max-width: 1024px) 100vw, 33vw"
                          : "(max-width: 1024px) 50vw, 33vw"
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
