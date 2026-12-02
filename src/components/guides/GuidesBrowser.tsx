import Link from "next/link";
import type { GuideSummary } from "@/data/guides-meta";
import GuideCard, { FeaturedGuideCard } from "./GuideCard";
import GuideCardsCarousel from "./GuideCardsCarousel";

const PINNED_LATEST_SLUG = "british-competitions-2027";
const LATEST_CAROUSEL_COUNT = 8;

/** Pinned competitions guide first, then the newest others, with no duplicates. */
function latestCarouselGuides(all: GuideSummary[]): GuideSummary[] {
  const pinned = all.find((g) => g.slug === PINNED_LATEST_SLUG);
  const others = all.filter((g) => g.slug !== PINNED_LATEST_SLUG);
  if (!pinned) return others.slice(0, LATEST_CAROUSEL_COUNT);
  return [pinned, ...others.slice(0, LATEST_CAROUSEL_COUNT - 1)];
}

type Props = {
  guides: GuideSummary[];
  featuredSlug?: string;
};

/** Featured guide and the Latest guides carousel on the /guides page. */
export default function GuidesBrowser({ guides, featuredSlug }: Props) {
  const featured = featuredSlug ? guides.find((g) => g.slug === featuredSlug) : undefined;

  return (
    <div>
      {featured ? (
        <div className="mb-12">
          <FeaturedGuideCard guide={featured} />
        </div>
      ) : null}

      <section aria-labelledby="latest-guides-heading" className="mb-12">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="latest-guides-heading" className="font-display text-2xl font-bold text-[#1C1917] sm:text-3xl">
            Latest guides
          </h2>
          <Link
            href="/guides/library"
            className="text-sm font-semibold text-[#1C1917] underline-offset-2 hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            View all guides
          </Link>
        </div>
        <GuideCardsCarousel>
          {latestCarouselGuides(guides).map((g) => (
            <li key={g.slug} className="w-[85%] shrink-0 snap-start sm:w-[58%] lg:w-[38%]">
              <GuideCard guide={g} />
            </li>
          ))}
        </GuideCardsCarousel>
      </section>
    </div>
  );
}
