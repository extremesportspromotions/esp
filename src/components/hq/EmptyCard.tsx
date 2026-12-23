import type { HqEmptyCard, HqFolderBlueprint } from "@/lib/hq/emptyCards";

/**
 * One of Cards 2 to 7: the same card frame, jump bar and collapsible folders as Card 1.
 * Folders without a blueprint are named and empty. A folder with a blueprint shows it as clean,
 * scannable sections in the corporate HQ style (navy, white, light grey, sans-serif).
 */
function FolderBlueprint({ b }: { b: HqFolderBlueprint }) {
  const label = "text-xs font-bold uppercase tracking-wide text-slate-500";
  return (
    <div className="space-y-3 break-words">
      <div>
        <p className={label}>Department</p>
        <p className="mt-0.5 text-base font-bold text-[#0E2141]">{b.department}</p>
      </div>
      <div>
        <p className={label}>Objective</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-700 sm:text-base">{b.objective}</p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-[#EEF1F5] px-3 py-2.5">
        <p className={label}>Commercial model</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-800 sm:text-base">{b.commercial}</p>
      </div>
      <ol className="space-y-2">
        {b.sections.map((s, i) => (
          <li key={s.title} className="flex gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0E2141] text-xs font-bold text-white"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0E2141] sm:text-base">
                <span className="sr-only">{i + 1}. </span>
                {s.title}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="rounded-lg bg-[#0E2141] px-3 py-2.5">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-300">End goal</p>
        <p className="mt-0.5 text-sm font-semibold leading-relaxed text-white sm:text-base">{b.endGoal}</p>
      </div>
    </div>
  );
}

export default function EmptyCard({ card, headingLevel = "h2" }: { card: HqEmptyCard; headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <section aria-labelledby={`${card.slug}-title`} className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="rounded-t-2xl border-b border-slate-200 px-4 py-4 sm:px-6">
        <Heading id={`${card.slug}-title`} className="text-xl font-extrabold text-[#0E2141] sm:text-2xl">
          {card.title}
        </Heading>
      </div>
      <nav
        aria-label={`Jump to a folder in ${card.title}`}
        className="grid grid-cols-2 gap-2 border-b border-slate-200 bg-white px-3 py-2 sm:grid-cols-4 sm:px-6"
      >
        {card.folders.map((fo) => (
          <a
            key={fo.n}
            href={`#${card.slug}-folder-${fo.n}`}
            className="flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/20 bg-[#EEF1F5] px-2 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]"
          >
            {fo.name}
          </a>
        ))}
      </nav>
      <div className="space-y-4 p-3 sm:p-6">
        {card.folders.map((fo) => (
          <details
            key={fo.n}
            id={`${card.slug}-folder-${fo.n}`}
            open
            className="group scroll-mt-20 rounded-xl border border-slate-200 border-l-4 border-l-[#C9A96A] bg-white"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
              <span className="text-base font-bold text-[#0E2141]">
                <span className="mr-2 text-[#C9A96A]">Folder {fo.n}</span>
                {fo.name}
              </span>
              <span className="text-xs font-semibold text-slate-500 group-open:hidden">Open</span>
              <span className="hidden text-xs font-semibold text-slate-500 group-open:inline">Close</span>
            </summary>
            {fo.blueprint ? (
              <div className="border-t border-slate-100 px-3 py-4 sm:px-4 sm:py-5">
                <FolderBlueprint b={fo.blueprint} />
              </div>
            ) : (
              /* Left empty on purpose, ready for editing later. */
              <div className="min-h-12 border-t border-slate-100 px-3 py-4 sm:px-4 sm:py-5" />
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
