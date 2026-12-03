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

/** Latest guides carousel on the /guides page. Featured card is omitted unless a featuredSlug is passed. */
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
        <h2 id="latest-guides-heading" className="font-display mb-6 text-2xl font-bold text-[#1C1917] sm:text-3xl">
          Latest guides
        </h2>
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
