import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import GuidesHeader from "@/components/guides/GuidesHeader";
import GuidesLibrary, { GuidesLibraryView } from "@/components/guides/GuidesLibrary";
import { getAllGuides } from "@/lib/guides";

const title = "Guides library";
const description =
  "Every published ESP guide, organised by sport — how-tos, safety advice and getting-started articles for extreme sports in the UK.";

export const metadata: Metadata = {
  title: `${title} | Extreme Sports Promotions`,
  description,
  alternates: { canonical: "/guides/library" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/guides/library",
  },
  twitter: { card: "summary", title, description },
};

export default function GuidesLibraryPage() {
  const guides = getAllGuides();
  return (
    <>
      <TopBar active="guides" />
      <main id="main" className="flex-1">
        <GuidesHeader
          eyebrow="ESP Guides"
          title="Guides library"
          tagline="A tidy shelf for every sport."
          intro="Every published guide, organised by sport. Start with getting started, then qualifications, competitions and the rest."
        >
          <nav aria-label="Breadcrumb" className="mt-6 text-sm font-medium text-[#1C1917]">
            <Link
              href="/guides"
              className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
            >
              ← Back to ESP Guides
            </Link>
          </nav>
        </GuidesHeader>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Suspense fallback={<GuidesLibraryView guides={guides} category="all" />}>
            <GuidesLibrary guides={guides} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
