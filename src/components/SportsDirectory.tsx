"use client";

import Image from "next/image";
import Link from "next/link";
import { sports } from "@/data/sports";
import { directoryCards, type DirectoryCard } from "@/data/sportsDirectory";
import { MATCH_FEE_ROWS } from "@/components/MatchFeeTable";

/**
 * Sports Directory grid. "Book now" on each card goes straight to the existing enquiry form on
 * /find-a-coach with that sport selected: /find-a-coach?sport=<id>#enquire
 * (The "Choose your option" sheet was removed at Matthew's request, 16 Dec 2026.)
 */

const LOWEST_FEE = MATCH_FEE_ROWS[0].fee;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

export default function SportsDirectory() {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {directoryCards.map((c, i) => (
        <SportCard key={c.id} card={c} first={i === 0} />
      ))}
    </ul>
  );
}

function SportCard({ card, first }: { card: DirectoryCard; first: boolean }) {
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
        <Link
          href={`/find-a-coach?sport=${card.id}#enquire`}
          aria-label={`Book now: ${card.title}`}
          className={`mt-5 inline-flex w-full items-center justify-center rounded-md bg-[#0E2141] px-6 py-3 text-center text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
        >
          Book now
        </Link>
      </div>
    </li>
  );
}
