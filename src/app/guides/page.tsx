import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import GuidesHeader from "@/components/guides/GuidesHeader";
import GuidesBrowser from "@/components/guides/GuidesBrowser";
import { getAllGuides } from "@/lib/guides";
import { sports } from "@/data/sports";
import HubTiles from "@/components/guides/HubTiles";
import { getHubSummaries, COURSE_PRICES_SLUG } from "@/lib/hubs";
import PricesGuideCard from "@/components/guides/PricesGuideCard";

const title = "ESP Guides — learn extreme sports the right way";
const description =
  "Practical how-tos, safety advice and first-timer guides for 16 extreme sports in the UK, from skydiving and paragliding to scuba diving and surfing.";

export const metadata: Metadata = {
  title: `${title} | Extreme Sports Promotions`,
  description,
  alternates: {
    canonical: "/guides",
    types: { "application/rss+xml": [{ url: "/guides/rss.xml", title: "ESP Guides" }] },
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/guides",
    images: [{ url: "/sports/paragliding.jpg", alt: "Paraglider over a mountain valley" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/sports/paragliding.jpg"] },
};

export default function GuidesIndexPage() {
  const guides = getAllGuides();
  const hubs = getHubSummaries();
  const prices = guides.find((g) => g.slug === COURSE_PRICES_SLUG);
  // Latest should not repeat numbered step-by-step hub guides (quick links like
  // British Competitions 2027 still belong here).
  const hubStepSlugs = new Set(hubs.flatMap((h) => h.slugs));
  const latestGuides = guides.filter((g) => !hubStepSlugs.has(g.slug));
  return (
    <>
      <TopBar active="guides" />
      <main id="main" className="flex-1">
        <GuidesHeader
          eyebrow="Information centre"
          title="ESP Guides"
          tagline="Learn extreme sports the right way — properly taught, safely progressed, right here in the UK."
          image={{ src: "/sports/paragliding.jpg", alt: "Paraglider over a mountain valley" }}
          intro={`Straight-talking guides to getting started, staying safe and choosing the right instruction: ${sports.length} sports, plus how matching works. No hype, no shortcuts — just what you need to know before your first session.`}
        />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          {prices ? <PricesGuideCard guide={prices} /> : null}
          <HubTiles hubs={hubs} />
          <GuidesBrowser guides={latestGuides} />
        </div>
      </main>
      <Footer />
    </>
  );
}
