import { GENERAL_SPORT } from "@/data/guides-meta";

export default function GuideNextSteps({ sport, sportName }: { sport: string; sportName: string }) {
  const isSport = sport !== GENERAL_SPORT;
  const mapHref = isSport ? `/find-a-coach?sport=${sport}#find-a-club` : "/find-a-coach#find-a-club";
  const enquireHref = isSport ? `/find-a-coach?sport=${sport}#enquire` : "/find-a-coach#enquire";
  return (
    <section aria-labelledby="next-steps-heading" className="relative overflow-hidden rounded-3xl border border-[#1A1A1A]/10 bg-surface p-6 sm:p-10">
      <div
        className="pointer-events-none absolute inset-0 hidden"
        aria-hidden
      />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-soft">Ready for the real thing?</p>
        <h2 id="next-steps-heading" className="font-display mt-2 text-2xl font-bold text-[#1A1A1A] sm:text-3xl">
          {isSport ? `Find ${sportName.toLowerCase()} clubs near you` : "Find a club near you"}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#1A1A1A]/75">
          Browse UK clubs, centres and schools on our map — or tell us what you want to
          achieve and we&apos;ll match you with a professional, UK-based coach.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={mapHref}
            className="inline-flex items-center justify-center rounded-lg border border-[#1A1A1A]/25 bg-[#1A1A1A]/5 px-7 py-3.5 text-sm font-semibold text-[#1A1A1A] transition hover:border-accent hover:text-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {isSport ? `Find ${sportName} clubs` : "Find clubs near you"}
          </a>
          <a
            href={enquireHref}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-3.5 text-[13px] font-semibold sm:px-7 sm:text-sm text-white transition hover:bg-[#1B3A6B] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Get matched
          </a>
        </div>
      </div>
    </section>
  );
}
