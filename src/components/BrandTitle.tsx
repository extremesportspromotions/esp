/**
 * Brand header with approved Option A emblem (bigger EXTREME SPORTS PROMOTIONS wordmark).
 * Assets: /public/logo.png (full), /public/icon.png (32px app icon); app icons in /public (apple-touch-icon, icon-192/512, favicon-32).
 * Logo and title render above the carousel; the pick-a-sport line renders below it.
 */
import Link from "next/link";
const showLogo = true;

const sectionClass =
  "relative overflow-hidden border-b border-[#1A1A1A]/10 bg-[#FFFFFF]";

function Backdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 hidden"
      aria-hidden
    />
  );
}

export function BrandLogo() {
  return (
    <section
      id="top"
      aria-label="Extreme Sports Promotions"
      className={sectionClass}
    >
      <Backdrop />
      <div className="relative mx-auto max-w-[90rem] px-3 pt-2 pb-1 text-center sm:px-4 sm:pt-2 sm:pb-1 lg:px-6 lg:pt-3 lg:pb-1">
        {showLogo ? (
          <>
            {/* logo.png is the 1200×630 navy stag ESP logo.
                Show the full artwork at natural aspect — no crop window. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Extreme Sports Promotions"
              className="mx-auto block h-auto w-full"
            />
            <h1 className="sr-only">Extreme Sports Promotions</h1>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent sm:text-sm">
              United Kingdom
            </p>
            <h1 className="font-display mt-3 text-4xl font-black uppercase leading-[0.95] tracking-[0.06em] text-[#1A1A1A] sm:text-6xl md:text-7xl lg:text-8xl">
              Extreme
              <span className="block text-accent">Sports</span>
              Promotions
            </h1>
          </>
        )}
      </div>
    </section>
  );
}

const icons = [
  { title: "UK-wide", text: "Coaches and clubs across the country.", d: "M2 20 8 9l4 6 3-4 7 9z M15 6a2 2 0 1 0 0-.01" },
  { title: "Expert coaches", text: "Matched to your sport and level.", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 3.6-7 8-7s8 3 8 7" },
  { title: "Practical guides", text: "Plain advice for every level.", d: "M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z M12 6v14" },
];

export function BrandPickLine() {
  return (
    <section aria-label="Get matched with a coach" className="border-b border-[#1A1A1A]/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
          {icons.map((i) => (
            <li key={i.title} className="flex items-start gap-4 rounded-2xl border border-[#1A1A1A]/10 bg-white p-5 sm:p-6">
              <svg viewBox="0 0 24 24" className="h-8 w-8 flex-none text-[#0E2141]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={i.d} />
              </svg>
              <span>
                <span className="block text-base font-semibold text-[#1A1A1A]">{i.title}</span>
                <span className="mt-1 block text-[15px] text-[#1A1A1A]/65">{i.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-12 text-center sm:mt-16">
          <p className="mx-auto max-w-xl text-2xl font-semibold tracking-tight text-[#1A1A1A] sm:text-3xl">
            Pick a sport → enquire → get matched with a coach.
          </p>
          <Link
            href="/find-a-coach#how-it-works"
            className="mt-7 inline-flex h-11 items-center justify-center rounded-lg bg-[#0E2141] px-7 text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]"
          >
            How it works
          </Link>
          <p className="mx-auto mt-5 max-w-lg text-sm text-[#1A1A1A]/60">
            Looking for somewhere to train near you?{" "}
            <Link href="/find-a-coach#find-a-club" className="text-[#1A1A1A]/80 underline underline-offset-2 hover:text-[#0E2141]">
              Find a club
            </Link>{" "}
            on the map.
          </p>
        </div>
      </div>
    </section>
  );
}
