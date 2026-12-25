import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import SportsCarousel from "@/components/SportsCarousel";
import SportsDirectory from "@/components/SportsDirectory";
import HowItWorks from "@/components/HowItWorks";
import ContactForm from "@/components/ContactForm";
import OrganizationJsonLd from "@/components/OrganizationJsonLd";

const HOME_DESCRIPTION =
  "All 130 extreme sports guides are free to read, with no sign-up or paywall. Our £19.99 per person match fee covers coach matching, vetting and organising qualifications or group trips, with a full 14-day refund if we do not match you.";

// Homepage description set here (preview, 25 Dec 2026) so the homepage states that the guides are free
// and what the match fee covers. Title and the rest come from the root layout.
export const metadata: Metadata = {
  title: "Bookings | Extreme Sports Promotions",
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Extreme Sports Promotions",
    description: HOME_DESCRIPTION,
    type: "website",
    url: "/",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "ESP Extreme Sports Promotions logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Extreme Sports Promotions",
    description: HOME_DESCRIPTION,
    images: ["/logo.png"],
  },
};

export default function Home() {
  return (
    <>
      <OrganizationJsonLd />
      <TopBar active="bookings" />
      <main id="main" className="flex-1 overflow-x-clip bg-white">
        {/* Title shot: the same video carousel as the top of /find-a-coach (Matthew, 16 Dec 2026).
            The old photo header wording is kept for screen readers only, because it would clash
            with the carousel's own sport titles. */}
        <h1 id="directory-heading" className="sr-only">
          Bookings
        </h1>
        <p className="sr-only">Extreme Sports Promotions. Bespoke coaching, full qualifications, and group expeditions — vetted and organised for you.</p>
        <SportsCarousel />

        <section aria-labelledby="sports-heading" className="mx-auto max-w-[90rem] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-10 lg:pb-28">
          {/* Header row: Matthew's wording replaces "Pick a sport", and "From £19.99 per person" is removed
              (preview, 25 Dec 2026). Plain typography only, keeping the existing subtle divider rule. */}
          <div className="mb-8 border-b border-[#1A1A1A]/10 pb-5 sm:mb-10 sm:pb-6">
            {/* Four stacked lines in one ESP navy, same order on phone and desktop (Matthew, 25 Dec 2026). */}
            <h2 id="sports-heading" className="text-2xl font-bold tracking-tight text-[#0E2141] sm:text-3xl">
              We organise your training and events
            </h2>
            <p className="mt-2.5 text-base font-medium leading-relaxed text-[#0E2141] sm:mt-3 sm:text-lg">
              Tailor-made bespoke trips for you or your team.
            </p>
            <p className="mt-1 text-base font-medium leading-relaxed text-[#0E2141] sm:text-lg">
              Price ranges are in our free guides
            </p>
            <p className="mt-1 text-base font-medium leading-relaxed text-[#0E2141] sm:text-lg">
              Become qualified
            </p>
          </div>
          <SportsDirectory />
        </section>

        {/* Directly under the sport cards: the full "How it works" section and then the full booking enquiry
            form, always open (Matthew, 16 Dec 2026: "remove the picture card you put in for enquiries and leave
            how it works and booking enquiries out in full underneath the cards"). Same components as /find-a-coach. */}
        <HowItWorks />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
