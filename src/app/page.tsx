import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import SportsCarousel from "@/components/SportsCarousel";
import SportsDirectory, { HowItWorksEnquiryCard } from "@/components/SportsDirectory";
import ClubsMapSection from "@/components/ClubsMapSection";
import { MATCH_FEE_ROWS } from "@/components/MatchFeeTable";

// Only the canonical is set here; title, description and openGraph come from the root layout.
export const metadata: Metadata = {
  title: "Bookings | Extreme Sports Promotions",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <TopBar active="bookings" />
      <main id="main" className="flex-1 bg-white">
        {/* Title shot: the same video carousel as the top of /find-a-coach (Matthew, 16 Dec 2026).
            The old photo header wording is kept for screen readers only, because it would clash
            with the carousel's own sport titles. */}
        <h1 id="directory-heading" className="sr-only">
          Bookings
        </h1>
        <p className="sr-only">Extreme Sports Promotions. Get trained by a pro.</p>
        <SportsCarousel />

        <section aria-labelledby="sports-heading" className="mx-auto max-w-[90rem] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-10 lg:pb-28">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-[#1A1A1A]/10 pb-5 sm:mb-10">
            <h2 id="sports-heading" className="text-2xl font-semibold tracking-tight text-[#1A1A1A] sm:text-3xl">
              Pick a sport
            </h2>
            <p className="text-sm text-[#1A1A1A]/60 sm:text-base">From {MATCH_FEE_ROWS[0].fee}</p>
          </div>
          <SportsDirectory />
          <HowItWorksEnquiryCard />
          {/* Map card under the How it works / Booking enquiry card (Matthew, 16 Dec 2026): the same
              "Find a club" UK club finder as on /find-a-coach, unchanged, in a card with the sport cards'
              rounded corners. It spans the full width of the sports grid so the map has room to work. */}
          <div className="mt-12 overflow-hidden rounded-2xl border border-[#1A1A1A]/10 bg-surface">
            <ClubsMapSection />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
