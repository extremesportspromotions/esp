import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import SportsDirectory from "@/components/SportsDirectory";

// Only the canonical is set here; title, description and openGraph come from the root layout.
export const metadata: Metadata = {
  title: "Bookings | Extreme Sports Promotions",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <TopBar active="bookings" />
      <main id="main" className="flex-1 bg-[#F6EFE3]">
        <section aria-labelledby="directory-heading" className="mx-auto max-w-3xl px-4 pb-2 pt-6 text-center sm:px-6 sm:pt-10">
          <div className="rounded-2xl border border-[#C9A96A]/25 bg-[#0E2141] px-6 py-6 shadow-sm sm:py-9">
            <h1 id="directory-heading" className="font-serif text-5xl font-semibold tracking-wide text-[#C9A96A] [-webkit-text-stroke:0.7px_#C9A96A] sm:text-7xl">
              Bookings
            </h1>
          </div>
        </section>

        <section aria-label="Sports directory" className="mx-auto max-w-[90rem] px-4 pb-14 pt-4 sm:px-6 sm:pb-20 lg:px-8">
          <SportsDirectory />
        </section>
      </main>
      <Footer />
    </>
  );
}
