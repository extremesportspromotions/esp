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
      <TopBar active="bookings" corporate />
      <main id="main" className="flex-1 bg-[#F4F6F8]">
        <section aria-labelledby="directory-heading" className="border-b border-[#0E2141]/10 bg-white">
          <div className="mx-auto max-w-[90rem] px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
            <h1 id="directory-heading" className="border-l-4 border-[#0E2141] pl-4 text-3xl font-semibold tracking-tight text-[#0E2141] sm:text-4xl">
              Bookings
            </h1>
          </div>
        </section>

        <section aria-label="Sports directory" className="mx-auto max-w-[90rem] px-4 pb-14 pt-6 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8">
          <SportsDirectory />
        </section>
      </main>
      <Footer corporate />
    </>
  );
}
