import Link from "next/link";
import { HQ_CARDS } from "@/lib/hq/cards";
import BookingInbox, { type InboxParams } from "@/components/hq/BookingInbox";
import CvBank, { type CvParams } from "@/components/hq/CvBank";
import Organiser from "@/components/hq/Organiser";
import ClubsMapSection from "@/components/ClubsMapSection";
import { HQ_EMPTY_CARDS } from "@/lib/hq/emptyCards";
import HqRevealHash from "@/components/hq/HqRevealHash";

/** The /hq main cards list and Card 1 sections. Moved unchanged out of the page so it can be shown in a local preview. */
export default function HqCardsOverview({
  inboxParams,
  cvParams,
  card1Open,
}: {
  inboxParams: InboxParams;
  cvParams: CvParams;
  card1Open: boolean;
}) {
  return (
    <div className="space-y-6">
      {/* HQ overview (Matthew, 23 Dec 2026: "put the folders inside the cards, so as I scroll i can only see the
          folders of the card i click"). Only the seven cards are listed here. Card 1 opens on this page when tapped;
          Cards 2 to 7 open their own card page, where their folders live. */}
      <HqRevealHash />
      <section
        aria-labelledby="hq-cards-title"
        className="rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-sm sm:p-6"
      >
        <h1
          id="hq-cards-title"
          className="px-1 text-xl font-semibold text-[#0E2141] sm:text-2xl"
        >
          HQ cards
        </h1>
        <ul className="mt-3 space-y-3">
          <li>
            <details id="card-1" open={card1Open} className="scroll-mt-4">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] border-l-4 border-l-[#0E2141] bg-white px-4 py-3 hover:border-[#0E2141] [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-[#0E2141] sm:text-lg">
                    {HQ_CARDS[0].title}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">
                    {HQ_CARDS[0].sections.length} sections ·{" "}
                    {HQ_CARDS[0].sections.map((x) => x.short).join(", ")}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl font-bold text-[#0E2141]"
                >
                  ›
                </span>
              </summary>
              <div className="mt-3">
                {HQ_CARDS.map((card) => (
                  <section
                    key={card.id}
                    aria-labelledby={`${card.id}-title`}
                    className="rounded-2xl border border-[#E5E7EB] bg-white shadow-sm"
                  >
                    <div className="rounded-t-2xl border-b border-[#E5E7EB] px-4 py-4 sm:px-6">
                      <h1
                        id={`${card.id}-title`}
                        className="text-xl font-semibold text-[#0E2141] sm:text-2xl"
                      >
                        {card.title}
                      </h1>
                      <Link
                        href="/hq/due"
                        className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] underline"
                      >
                        Monthly due for deletion list
                      </Link>
                    </div>
                    <nav
                      aria-label="Jump to a section"
                      className="sticky top-0 z-10 grid grid-cols-2 gap-2 sm:grid-cols-4 border-b border-[#E5E7EB] bg-white/95 px-3 py-2 backdrop-blur sm:px-6"
                    >
                      {card.sections.map((s) => (
                        <a
                          key={s.id}
                          href={`#${s.id}`}
                          className="flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/20 bg-[#F7F7F7] px-2 text-center text-sm font-bold text-[#0E2141] hover:border-[#0E2141]"
                        >
                          {s.short}
                        </a>
                      ))}
                    </nav>
                    <div className="space-y-4 p-3 sm:p-6">
                      {card.sections.map((s, i) => (
                        <details
                          key={s.id}
                          id={s.id}
                          className="group scroll-mt-20 rounded-xl border border-[#E5E7EB] border-l-4 border-l-[#0E2141] bg-white"
                        >
                          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                            <span className="text-base font-bold text-[#0E2141]">
                              <span className="mr-2 text-[#0E2141]">
                                S{i + 1}
                              </span>
                              {s.label}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 group-open:hidden">
                              Open
                            </span>
                            <span className="hidden text-xs font-semibold text-slate-500 group-open:inline">
                              Close
                            </span>
                          </summary>
                          <div className="border-t border-slate-100 px-3 py-4 sm:px-4 sm:py-5">
                            {s.id === "s1-inbox" ? (
                              <BookingInbox params={inboxParams} />
                            ) : s.id === "s2-cv-bank" ? (
                              <CvBank params={cvParams} />
                            ) : s.id === "s3-organiser" ? (
                              <Organiser />
                            ) : s.id === "s4-map" ? (
                              <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                                <ClubsMapSection />
                              </div>
                            ) : (
                              <>
                                <p className="text-base text-slate-700">
                                  {s.empty}
                                </p>
                                <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                  {s.stage}
                                </p>
                              </>
                            )}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </details>
          </li>
          {HQ_EMPTY_CARDS.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/hq/cards/${c.slug}`}
                className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] border-l-4 border-l-[#0E2141] bg-white px-4 py-3 hover:border-[#0E2141]"
              >
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-[#0E2141] sm:text-lg">
                    {c.title}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">
                    {c.folders.length} folders ·{" "}
                    {c.folders.map((x) => x.name || `Folder ${x.n}`).join(", ")}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl font-bold text-[#0E2141]"
                >
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
