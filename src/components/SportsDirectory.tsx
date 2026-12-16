"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sports } from "@/data/sports";
import { directoryCards, type DirectoryCard } from "@/data/sportsDirectory";
import { MATCH_FEE_ROWS } from "@/components/MatchFeeTable";
import { REFUND_LINE } from "@/lib/payment";

/**
 * Sports Directory grid. Each card opens a bottom sheet on phones (a centred pop-up on larger screens)
 * with the three offers. It uses the browser's own <dialog>, so Escape closes it, focus stays inside
 * while it is open and goes back to the card when it closes.
 *
 * Book now links go into the existing enquiry form on /find-a-coach:
 *   Experience day  ->  ?sport=<id>&fee=experience-day
 *   Training        ->  ?sport=<id>&fee=become-qualified
 *   Group booking   ->  ?type=group&sport=<id>
 */
const DIALOG_ID = "sport-offer-dialog";

type OfferKey = "experience" | "training" | "group";

const OFFER_ROWS: { key: OfferKey; row: (typeof MATCH_FEE_ROWS)[number]; href: (id: string) => string }[] = [
  { key: "experience", row: MATCH_FEE_ROWS[0], href: (id) => `/find-a-coach?sport=${id}&fee=experience-day#enquire` },
  { key: "training", row: MATCH_FEE_ROWS[1], href: (id) => `/find-a-coach?sport=${id}&fee=become-qualified#enquire` },
  { key: "group", row: MATCH_FEE_ROWS[2], href: (id) => `/find-a-coach?type=group&sport=${id}#enquire` },
];

const LOWEST_FEE = MATCH_FEE_ROWS[0].fee;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

export default function SportsDirectory() {
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const card = directoryCards.find((c) => c.id === openId) ?? null;

  // Open or close the native dialog to match state, and stop the page behind scrolling while it is open.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openId && !d.open) d.showModal();
    if (!openId && d.open) d.close();
    document.body.style.overflow = openId ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [openId]);

  return (
    <>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {directoryCards.map((c, i) => (
          <SportCard key={c.id} card={c} first={i === 0} expanded={openId === c.id} onOpen={() => setOpenId(c.id)} />
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        id={DIALOG_ID}
        aria-labelledby="sport-offer-title"
        onClose={() => setOpenId(null)}
        onClick={(e) => {
          // A click on the dark backdrop (the dialog element itself) closes it.
          if (e.target === dialogRef.current) setOpenId(null);
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-lg border-0 bg-[#F4F6F8] p-0 text-[#1C1917] shadow-2xl backdrop:bg-[#0E2141]/70 sm:inset-0 sm:m-auto sm:max-h-[90dvh] sm:max-w-xl sm:rounded-lg"
      >
        {card && <OfferPanel card={card} onClose={() => setOpenId(null)} />}
      </dialog>
    </>
  );
}

function SportCard({
  card,
  first,
  expanded,
  onOpen,
}: {
  card: DirectoryCard;
  first: boolean;
  expanded: boolean;
  onOpen: () => void;
}) {
  const alt = sports.find((s) => s.id === card.id)?.alt ?? card.title;
  return (
    <li className="group flex flex-col overflow-hidden rounded-md border border-[#0E2141]/15 bg-white shadow-[0_1px_2px_rgba(14,33,65,0.06)] transition hover:border-[#0E2141]/35 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E2141]">
        <Image
          src={card.image}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          loading={first ? "eager" : "lazy"}
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
          style={card.position ? { objectPosition: card.position } : undefined}
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl font-semibold tracking-tight text-[#0E2141]">{card.title}</h2>
        <p className="mt-1 text-sm font-semibold text-[#0E2141]">
          From {LOWEST_FEE} <span className="font-normal text-[#1C1917]/60">· ESP match fee</span>
        </p>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#1C1917]/80">{card.description}</p>
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-expanded={expanded}
          aria-controls={DIALOG_ID}
          aria-label={`Book now: ${card.title}. See the three options`}
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0E2141] px-6 py-3 text-center text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
        >
          Book now
          <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 fill-current">
            <path d="M5.5 7.5 10 12l4.5-4.5-1.1-1.1L10 9.8 6.6 6.4z" />
          </svg>
        </button>
      </div>
    </li>
  );
}

function OfferPanel({ card, onClose }: { card: DirectoryCard; onClose: () => void }) {
  return (
    <div>
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#0E2141] px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Choose your option</p>
          <h2 id="sport-offer-title" className="text-2xl font-semibold tracking-tight text-white">
            {card.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`-mr-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#F6EFE3] transition hover:bg-white/10 ${focusRing}`}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5 fill-current">
            <path d="m5.3 4.2 4.7 4.7 4.7-4.7 1.1 1.1L11.1 10l4.7 4.7-1.1 1.1-4.7-4.7-4.7 4.7-1.1-1.1L8.9 10 4.2 5.3z" />
          </svg>
        </button>
      </div>

      <ul className="space-y-3 px-4 py-4 sm:px-5">
        {OFFER_ROWS.map(({ key, row, href }) => (
          <li key={key} className="rounded-md border border-[#0E2141]/15 bg-white p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold leading-snug text-[#0E2141]">{row.want}</h3>
              <p className="shrink-0 whitespace-nowrap text-right">
                <span className="text-lg font-semibold tracking-tight text-[#0E2141] sm:text-xl">{row.fee}</span>
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#1C1917]/55">match fee</span>
              </p>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-[#1C1917]/80">{card.offers[key]}</p>
            <Link
              href={href(card.id)}
              aria-label={`Book now: ${row.want}, ${card.title}`}
              className={`mt-3 inline-flex w-full items-center justify-center rounded-md bg-[#0E2141] px-6 py-2.5 text-center text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
            >
              Book now
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-[#0E2141]/10 px-5 pb-6 pt-4 text-sm leading-relaxed text-[#1C1917]/70">
        <p className="font-semibold text-[#1C1917]">{REFUND_LINE}</p>
        <p className="mt-1">
          The match fee is paid to ESP up front. The coach or club bills you separately for the training.
        </p>
      </div>
    </div>
  );
}
