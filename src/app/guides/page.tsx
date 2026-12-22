import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import GuidesHeader from "@/components/guides/GuidesHeader";
import GuidesBrowser from "@/components/guides/GuidesBrowser";
import { getAllGuides } from "@/lib/guides";
import { sports } from "@/data/sports";
import HubTiles from "@/components/guides/HubTiles";
import { getHubSummaries, COURSE_PRICES_SLUG, COMPETITIONS_SLUG, QUALIFICATIONS_SLUG } from "@/lib/hubs";
import PricesGuideCard from "@/components/guides/PricesGuideCard";

const TAILORED_GUIDE_SLUG = "tailored-bookings-guide";

const title = "ESP Guides — learn extreme sports the right way";
const description =
  "Practical how-tos, typical UK prices, safety advice and first-timer guides for extreme sports in the UK, from skydiving and wind tunnel flying to scuba diving and surfing.";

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
  // Latest guides includes British competitions 2027, UK qualifications by sport, and Tailored bookings guide (Matthew, 22 Dec 2026).
  const latestOrder = [COMPETITIONS_SLUG, QUALIFICATIONS_SLUG, TAILORED_GUIDE_SLUG];
  const latestGuides = latestOrder
    .map((slug) => guides.find((g) => g.slug === slug))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <>
      <TopBar active="guides" />
      <main id="main" className="flex-1">
        <GuidesHeader
          eyebrow="Information centre"
          title="ESP Guides"
          tagline="Learn extreme sports the right way — properly taught, safely progressed, right here in the UK."
          image={{ src: "/sports/paragliding.jpg", alt: "Paraglider over a mountain valley" }}
          intro={`Straight-talking guides to getting started, typical UK prices, staying safe and choosing the right instruction across ${sports.length} sports, plus tailored bookings and how matching works.`}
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
