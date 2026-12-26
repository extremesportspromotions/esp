import HqRevealHash from "@/components/hq/HqRevealHash";
import type { HqBlock, HqEmptyCard, HqFolderBlueprint } from "@/lib/hq/emptyCards";

/**
 * One of Cards 2 to 7: the same card frame, jump bar and collapsible folders as Card 1.
 * Folders without a blueprint are named and empty. A folder with a blueprint shows it as clean,
 * scannable sections in the corporate HQ style (navy, white, light grey, sans-serif).
 */
const labelCls = "text-xs font-bold uppercase tracking-wide text-slate-500";

function FolderBlueprint({ b }: { b: HqFolderBlueprint }) {
  const label = labelCls;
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

function NumberBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0E2141] text-xs font-bold text-white"
    >
      {n}
    </span>
  );
}

/** Blueprint blocks for Cards 3 to 7, in the same corporate style as the Card 2 blueprints. */
function Blocks({ blocks }: { blocks: HqBlock[] }) {
  return (
    <div className="space-y-3 break-words">
      {blocks.map((b, k) => {
        if (b.kind === "text")
          return (
            <p key={k} className="text-sm leading-relaxed text-slate-700 sm:text-base">
              {b.text}
            </p>
          );
        if (b.kind === "field") {
          if (b.tone === "callout")
            return (
              <div key={k} className="rounded-lg bg-[#0E2141] px-3 py-2.5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-300">{b.label}</p>
                <p className="mt-0.5 text-sm font-semibold leading-relaxed text-white sm:text-base">{b.text}</p>
                {b.more?.map((m) => (
                  <p key={m} className="mt-2 text-sm leading-relaxed text-slate-100">
                    {m}
                  </p>
                ))}
              </div>
            );
          if (b.tone === "box")
            return (
              <div key={k} className="rounded-lg border border-slate-200 bg-[#EEF1F5] px-3 py-2.5">
                <p className={labelCls}>{b.label}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-800 sm:text-base">{b.text}</p>
              </div>
            );
          const strong = b.label === "Operation" || b.label === "Department" || b.label === "Lead" || b.label === "Purpose";
          return (
            <div key={k}>
              <p className={labelCls}>{b.label}</p>
              <p
                className={
                  b.label === "Operation"
                    ? "mt-0.5 text-base font-bold text-[#0E2141]"
                    : strong
                      ? "mt-0.5 text-sm leading-relaxed text-slate-800 sm:text-base"
                      : "mt-0.5 text-sm leading-relaxed text-slate-700 sm:text-base"
                }
              >
                {b.text}
              </p>
            </div>
          );
        }
        if (b.kind === "steps")
          return (
            <ol key={k} className="space-y-2">
              {b.items.map((s, i) => (
                <li key={s.title} className="flex gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                  <NumberBadge n={i + 1} />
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
          );
        if (b.kind === "list")
          return (
            <div key={k} className="rounded-lg border border-[#0E2141]/15 bg-[#EEF1F5] px-3 py-3">
              <p className="text-sm font-bold text-[#0E2141] sm:text-base">{b.heading}</p>
              <ol className="mt-2 space-y-1.5">
                {b.items.map((t, i) => (
                  <li key={t} className="flex items-start gap-3">
                    <NumberBadge n={i + 1} />
                    <p className="min-w-0 pt-1 text-sm leading-relaxed text-slate-800">
                      <span className="sr-only">{i + 1}. </span>
                      {t}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          );
        // bullets
        return (
          <div key={k} className="rounded-lg border border-slate-200 bg-white px-3 py-3">
            {b.heading ? <p className="text-sm font-bold text-[#0E2141] sm:text-base">{b.heading}</p> : null}
            <ul className={`space-y-1.5 ${b.heading ? "mt-2" : ""}`}>
              {b.items.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A96A]" />
                  <span className="min-w-0">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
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
        {card.intro ? (
          <div className="mt-3 rounded-lg border border-slate-200 bg-[#EEF1F5] px-3 py-2.5">
            <Blocks blocks={card.intro} />
          </div>
        ) : null}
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
            {fo.name || `Folder ${fo.n}`}
          </a>
        ))}
      </nav>
      <HqRevealHash />
      <div className="space-y-4 p-3 sm:p-6">
        <p className="px-1 text-sm text-slate-600">Tap a folder to open it.</p>
        {card.folders.map((fo) => (
          <details
            key={fo.n}
            id={`${card.slug}-folder-${fo.n}`}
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
            ) : fo.blocks ? (
              <div className="border-t border-slate-100 px-3 py-4 sm:px-4 sm:py-5">
                <Blocks blocks={fo.blocks} />
              </div>
            ) : (
              /* Left empty on purpose, ready for editing later. */
              <div className="min-h-12 border-t border-slate-100 px-3 py-4 sm:px-4 sm:py-5" />
            )}
          </details>
        ))}
        {card.after ? (
          <div
            id={`${card.slug}-card-notes`}
            className="rounded-xl border border-slate-200 border-l-4 border-l-[#0E2141] bg-white px-3 py-4 sm:px-4 sm:py-5"
          >
            <BlocksAfter blocks={card.after} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Card-level notes after the folders (Card 6 operating rule, Card 7 core principles). */
function BlocksAfter({ blocks }: { blocks: HqBlock[] }) {
  const first = blocks[0];
  if (first?.kind === "field")
    return (
      <div className="space-y-2 break-words">
        <p className="text-base font-bold text-[#0E2141]">{first.label}</p>
        <p className="rounded-lg border border-slate-200 bg-[#EEF1F5] px-3 py-2.5 text-sm font-semibold leading-relaxed text-[#0E2141] sm:text-base">
          {first.text}
        </p>
        {blocks.slice(1).map((b) =>
          b.kind === "text" ? (
            <p key={b.text} className="text-sm leading-relaxed text-slate-700 sm:text-base">
              {b.text}
            </p>
          ) : null,
        )}
      </div>
    );
  return <Blocks blocks={blocks} />;
}
