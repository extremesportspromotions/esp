import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import HashRedirect from "@/components/HashRedirect";
import { sports } from "@/data/sports";
import { directoryCards, directoryIntro } from "@/data/sportsDirectory";

// Only the canonical is set here; title, description and openGraph come from the root layout.
export const metadata: Metadata = {
  title: "Bookings | Extreme Sports Promotions",
  alternates: { canonical: "/" },
};

// "Book now" goes into the existing group booking enquiry and payment steps (now on /find-a-coach),
// with Group selected and the sport already picked.
const bookHref = (id: string) => `/find-a-coach?type=group&sport=${id}#enquire`;

export default function Home() {
  return (
    <>
      <HashRedirect />
      <TopBar active="bookings" />
      <main id="main" className="flex-1 bg-[#F6EFE3]">
        <section aria-labelledby="directory-heading" className="mx-auto max-w-3xl px-4 pb-6 pt-10 text-center sm:px-6 sm:pt-14">
          <h1 id="directory-heading" className="font-display text-3xl font-bold text-[#0E2141] sm:text-5xl">
            Bookings
          </h1>
          <p className="mt-4 text-lg font-semibold leading-snug text-[#0E2141] sm:text-xl">{directoryIntro.heading}</p>
          <p className="mt-3 text-base leading-relaxed text-[#1C1917]/80 sm:text-lg">{directoryIntro.body}</p>
        </section>

        <section aria-label="Sports directory" className="mx-auto max-w-[90rem] px-4 pb-14 pt-4 sm:px-6 sm:pb-20 lg:px-8">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {directoryCards.map((card) => {
              const alt = sports.find((s) => s.id === card.id)?.alt ?? card.title;
              return (
                <li key={card.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-white shadow-sm">
                  <div className="relative aspect-[4/3] w-full bg-[#0E2141]">
                    <Image
                      src={card.image}
                      alt={alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                      style={card.position ? { objectPosition: card.position } : undefined}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-xl font-bold text-[#0E2141] sm:text-2xl">{card.title}</h2>
                    <p className="mt-2 flex-1 text-[#1C1917]/80">{card.description}</p>
                    <Link
                      href={bookHref(card.id)}
                      aria-label={`Book now: ${card.title}`}
                      className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-accent px-6 py-3 text-center font-semibold text-white shadow-md shadow-accent/20 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Book now
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
