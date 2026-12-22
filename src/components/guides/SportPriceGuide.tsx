import Link from "next/link";
import { GUIDE_PRICES, GUIDE_PRICES_NOTE } from "@/data/guidePrices";

/**
 * Verified UK course price guide box placed at the top of sport guide pages and sport hubs
 * so customers immediately see typical UK prices to expect (Matthew, 22 Dec 2026).
 */
export default function SportPriceGuide({ sport, sportName }: { sport: string; sportName: string }) {
  const rows = GUIDE_PRICES[sport];
  if (!rows || rows.length === 0) return null;

  return (
    <section
      aria-labelledby="sport-price-guide-heading"
      className="rounded-2xl border border-[#1A1A1A]/12 bg-[#F7F7F7] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#1A1A1A]/10 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E2141]">Price guide</p>
          <h2 id="sport-price-guide-heading" className="mt-1 text-xl font-bold tracking-tight text-[#1A1A1A] sm:text-2xl">
            What {sportName.toLowerCase()} typically costs in the UK
          </h2>
        </div>
        <Link
          href="/guides/uk-course-prices"
          className="text-sm font-semibold text-[#0E2141] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]"
        >
          Full UK price guide →
        </Link>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl border border-[#1A1A1A]/10 bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#0E2141]">{row.label}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#1A1A1A]/85">
              {row.text.replace(/^Typical UK price:s*/, "")}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-xs leading-relaxed text-[#1A1A1A]/65">{GUIDE_PRICES_NOTE}</p>
    </section>
  );
}
