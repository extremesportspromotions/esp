import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";

const title = "Tailored Bookings | Extreme Sports Promotions";
const description =
  "Plan a bespoke extreme sports day, multi-sport weekend, corporate event or custom training package with vetted, qualified UK coaches.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tailored-bookings" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/tailored-bookings",
    images: [{ url: "/sports/mountaineering.jpg", alt: "Walker overlooking a misty UK valley" }],
  },
};

export default function TailoredBookingsPage() {
  return (
    <>
      <TopBar active="bookings" />
      <main id="main" className="flex-1 bg-white">
        <section className="relative overflow-hidden bg-[#0E2141] text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-2 lg:px-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Bespoke coach matching</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Tailored Bookings
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                Corporate, groups, team building, family, friends or rivalry: we tailor your adventures especially
                for you.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/#enquire"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-[#0E2141] transition hover:bg-[#F7F7F7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Book now
                </Link>
                <Link
                  href="/guides/tailored-bookings-guide"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Read the guide →
                </Link>
              </div>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15">
              <Image
                src="/sports/mountaineering.jpg"
                alt="Walker looking out over a UK mountain valley"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-12 px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <section aria-labelledby="tailored-what-heading">
            <h2 id="tailored-what-heading" className="text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
              What we can arrange
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Multi-sport itineraries",
                  body: "Pick two or more sports across Land, Sea and Air, all in one plan.",
                },
                {
                  title: "Weekends & longer packages",
                  body: "Weekend trips or longer coaching packages, matched to your dates and UK region.",
                },
                {
                  title: "Corporate & team days",
                  body: "Bring your team together with vetted UK centres, one named contact and an invoice for your accounts if needed.",
                },
                {
                  title: "Quoted up front",
                  body: "Tailored and longer packages are quoted on request, so you know the price before you commit. Club training is billed separately by the club.",
                },
              ].map((item) => (
                <article key={item.title} className="rounded-2xl border border-[#1A1A1A]/10 bg-[#F7F7F7] p-5">
                  <h3 className="text-base font-bold text-[#0E2141]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/75">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="tailored-how-heading"
            className="rounded-2xl border border-[#1A1A1A]/10 bg-[#F7F7F7] p-5 sm:p-8"
          >
            <h2 id="tailored-how-heading" className="text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
              How to book
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#1A1A1A]/75">
              Head to our booking form, enter the number of people, choose your sports and tap your dates on the
              calendar, then tell us what you&apos;re looking for in the notepad. We&apos;ll build the plan around
              you.
            </p>
            <Link
              href="/#enquire"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[#0E2141] px-6 text-sm font-semibold text-white transition hover:bg-[#1B3A6B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]"
            >
              Book now
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
