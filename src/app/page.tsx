import type { Metadata } from "next";
import Image from "next/image";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import SportsDirectory from "@/components/SportsDirectory";
import { MATCH_FEE_ROWS } from "@/components/MatchFeeTable";

// Only the canonical is set here; title, description and openGraph come from the root layout.
export const metadata: Metadata = {
  title: "Bookings | Extreme Sports Promotions",
  alternates: { canonical: "/" },
};

// Header photo: the existing mountaineering slide photo (no new photos).
const HERO = { src: "/sports/mountaineering-carousel-v1.webp", alt: "Climbers on a snowy mountain ridge" };

export default function Home() {
  return (
    <>
      <TopBar active="bookings" />
      <main id="main" className="flex-1 bg-white">
        <section aria-labelledby="directory-heading" className="relative isolate overflow-hidden bg-[#0B1626]">
          <div className="relative h-[52svh] min-h-[320px] max-h-[620px] w-full">
            <Image src={HERO.src} alt={HERO.alt} fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/5" aria-hidden />
            <div className="absolute inset-x-0 bottom-0">
              <div className="mx-auto max-w-[90rem] px-5 pb-9 sm:px-8 sm:pb-14 lg:px-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80 sm:text-sm">Extreme Sports Promotions</p>
                <h1 id="directory-heading" className="mt-2 text-[2.75rem] font-semibold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
                  Bookings
                </h1>
                <p className="mt-4 max-w-xl text-base text-white/90 sm:text-xl">Get trained by a pro.</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="sports-heading" className="mx-auto max-w-[90rem] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-10 lg:pb-28">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-[#1A1A1A]/10 pb-5 sm:mb-10">
            <h2 id="sports-heading" className="text-2xl font-semibold tracking-tight text-[#1A1A1A] sm:text-3xl">
              Pick a sport
            </h2>
            <p className="text-sm text-[#1A1A1A]/60 sm:text-base">From {MATCH_FEE_ROWS[0].fee}</p>
          </div>
          <SportsDirectory />
        </section>
      </main>
      <Footer />
    </>
  );
}
