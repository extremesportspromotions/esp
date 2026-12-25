type Pillar = { title: string; body: string };

// Homepage clarity strip (preview, 25 Dec 2026): a short positioning line and three trust points,
// placed directly under the sport carousel so visitors and search tools can see straight away
// that the guides are free and what the £19.99 per person match fee covers.
const pillars: Pillar[] = [
  { title: "Vetted World-Class Coaches", body: "Accredited UK & global specialists" },
  { title: "Zero Admin & Logistics", body: "We organise dates, equipment & groups" },
  { title: "14-Day Refund Guarantee", body: "100% back if unmatched" },
];

export default function HomeClarity() {
  return (
    <section aria-labelledby="home-clarity-heading" className="border-b border-[#1A1A1A]/10 bg-[#F7F7F7]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <h2 id="home-clarity-heading" className="sr-only">
          About Extreme Sports Promotions
        </h2>
        <p
          data-positioning-line
          className="mx-auto max-w-4xl text-center text-[15px] leading-relaxed text-[#1A1A1A]/80 sm:text-base"
        >
          All 130 of our extreme sports guides are free to read, with no sign-up or paywall. Our £19.99 per
          person match fee covers hands-on coach matching, vetting, and organising qualifications or group
          trips, backed by a full 14-day refund if we do not match you.
        </p>

        <ul data-trust-strip className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {pillars.map((p) => (
            <li
              key={p.title}
              className="flex items-start gap-3 rounded-xl border border-[#1A1A1A]/10 bg-white px-4 py-3.5 sm:flex-col sm:items-center sm:px-5 sm:py-4 sm:text-center"
            >
              <span
                className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0E2141] text-[11px] font-bold text-white sm:mt-0"
                aria-hidden
              >
                ✓
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#0E2141] sm:text-[15px]">{p.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-[#1A1A1A]/65">{p.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
