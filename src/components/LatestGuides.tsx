import Link from "next/link";
import GuideCard from "@/components/guides/GuideCard";
import GuideCardsCarousel from "@/components/guides/GuideCardsCarousel";
import { GENERAL_SPORT, getSport, type GuideSummary } from "@/data/guides-meta";
import { getAllGuides } from "@/lib/guides";

const HOME_GUIDE_COUNT = 8;

/** Prefer the official beginner guide for a sport, else a Getting started guide, else featured/newest. */
function pickGuideForSport(sport: string, all: GuideSummary[]): GuideSummary | undefined {
  const ofSport = all.filter((g) => g.sport === sport);
  if (ofSport.length === 0) return undefined;
  const officialSlug = getSport(sport)?.guide.replace(/^\/guides\//, "");
  const official = officialSlug ? ofSport.find((g) => g.slug === officialSlug) : undefined;
  if (official) return official;
  const starter = ofSport.find((g) => g.category === "Getting started");
  if (starter) return starter;
  return ofSport.find((g) => g.featured) ?? ofSport[0];
}

/** One published guide per distinct sport, up to `limit`, in newest-sport order. */
function getHomepageGuides(limit = HOME_GUIDE_COUNT): GuideSummary[] {
  const all = getAllGuides();
  const picked: GuideSummary[] = [];
  const seen = new Set<string>();
  for (const g of all) {
    if (picked.length >= limit) break;
    if (g.sport === GENERAL_SPORT || seen.has(g.sport)) continue;
    seen.add(g.sport);
    const chosen = pickGuideForSport(g.sport, all);
    if (chosen) picked.push(chosen);
  }
  return picked;
}

/** Small homepage strip showing eight guides, each from a different sport. Renders nothing if there are none. */
export default function LatestGuides() {
  const guides = getHomepageGuides();
  if (guides.length === 0) return null;
  return (
    <section aria-labelledby="latest-guides-heading" className="bg-[#F6EFE3]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-20 lg:pb-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">ESP Guides</p>
            <h2 id="latest-guides-heading" className="font-display mt-2 text-3xl font-bold text-[#1C1917] sm:text-4xl">
              Never leap alone.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#1C1917]/70 sm:text-lg">
              Let&apos;s find the right coach for you.
            </p>
          </div>
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#1C1917]/25 bg-[#1C1917]/5 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-[#1C1917] transition hover:border-accent hover:text-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:self-auto"
          >
            All guides →
          </Link>
        </div>
        <GuideCardsCarousel>
          {guides.map((g) => (
            <li key={g.slug} className="w-[85%] shrink-0 snap-start sm:w-[58%] lg:w-[38%]">
              <GuideCard guide={g} />
            </li>
          ))}
        </GuideCardsCarousel>
      </div>
    </section>
  );
}
