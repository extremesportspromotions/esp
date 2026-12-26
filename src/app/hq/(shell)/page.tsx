import type { Metadata } from "next";
import Link from "next/link";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { unseenCount } from "@/lib/hq/bookings";
import { HQ_CARDS } from "@/lib/hq/cards";
import BookingInbox, { type InboxParams } from "@/components/hq/BookingInbox";
import CvBank, { type CvParams } from "@/components/hq/CvBank";
import Organiser from "@/components/hq/Organiser";
import ClubsMapSection from "@/components/ClubsMapSection";
import { HQ_EMPTY_CARDS } from "@/lib/hq/emptyCards";
import HqRevealHash from "@/components/hq/HqRevealHash";

export const dynamic = "force-dynamic";

// The tab shows "(3) ESP HQ" while 3 bookings are still unopened.
export async function generateMetadata(): Promise<Metadata> {
  if (!(await isOwner())) return {};
  let n = 0;
  if (dbConfigured()) n = await unseenCount().catch(() => 0);
  return { title: n > 0 ? `(${n}) ESP HQ` : "ESP HQ" };
}

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

export default async function HqHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  const sp = await searchParams;
  const inboxParams: InboxParams = {
    f: first(sp.f),
    q: first(sp.q),
    sport: first(sp.sport),
    paid: first(sp.paid),
  };
  const cvKeys = [
    "cq",
    "csport",
    "cloc",
    "ctags",
    "cvet",
    "ckind",
    "cdue",
    "cnear",
    "cmiles",
    "csort",
    "cgroup",
    "cv",
  ] as const;
  const cvParams: CvParams = Object.fromEntries(
    cvKeys.map((k) => [k, first(sp[k])]),
  );
  // Links back to a Card 1 section carry its filters or a result flag in the query, e.g. /hq?cv=deleted#s2-cv-bank.
  // Open Card 1 straight away for those, so the section they point to is visible.
  const card1Open = Object.values(sp).some((v) => v !== undefined);
  return (
    <div className="space-y-6">
      {/* HQ overview (Matthew, 23 Dec 2026: "put the folders inside the cards, so as I scroll i can only see the
          folders of the card i click"). Only the seven cards are listed here. Card 1 opens on this page when tapped;
          Cards 2 to 7 open their own card page, where their folders live. */}
      <HqRevealHash />
      <section
        aria-labelledby="hq-cards-title"
        className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6"
      >
        <h1
          id="hq-cards-title"
          className="px-1 text-xl font-extrabold text-[#0E2141] sm:text-2xl"
        >
          HQ cards
        </h1>
        <ul className="mt-3 space-y-3">
          <li>
            <details id="card-1" open={card1Open} className="scroll-mt-4">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-slate-200 border-l-4 border-l-[#C9A96A] bg-white px-4 py-3 hover:border-[#C9A96A] [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block text-base font-extrabold text-[#0E2141] sm:text-lg">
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
                    className="rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="rounded-t-2xl border-b border-slate-200 px-4 py-4 sm:px-6">
                      <h1
                        id={`${card.id}-title`}
                        className="text-xl font-extrabold text-[#0E2141] sm:text-2xl"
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
                      className="sticky top-0 z-10 grid grid-cols-2 gap-2 sm:grid-cols-4 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:px-6"
                    >
                      {card.sections.map((s) => (
                        <a
                          key={s.id}
                          href={`#${s.id}`}
                          className="flex min-h-11 items-center justify-center rounded-lg border border-[#0E2141]/20 bg-[#EEF1F5] px-2 text-center text-sm font-bold text-[#0E2141] hover:border-[#C9A96A]"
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
                          className="group scroll-mt-20 rounded-xl border border-slate-200 border-l-4 border-l-[#C9A96A] bg-white"
                        >
                          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                            <span className="text-base font-bold text-[#0E2141]">
                              <span className="mr-2 text-[#C9A96A]">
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
                              <div className="overflow-hidden rounded-xl border border-slate-200">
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
                className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-slate-200 border-l-4 border-l-[#C9A96A] bg-white px-4 py-3 hover:border-[#C9A96A]"
              >
                <span className="min-w-0">
                  <span className="block text-base font-extrabold text-[#0E2141] sm:text-lg">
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
