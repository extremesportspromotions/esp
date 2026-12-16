"use client";

import Image from "next/image";
import Link from "next/link";
import { sports } from "@/data/sports";
import { directoryCards, type DirectoryCard } from "@/data/sportsDirectory";

/**
 * Sports Directory: a picture-led grid (large photo, title, price, short description, Book now).
 * "Book now" on each card goes straight to the existing enquiry form on
 * /find-a-coach with that sport selected: /find-a-coach?sport=<id>#enquire
 * (The "Choose your option" sheet was removed at Matthew's request, 16 Dec 2026.)
 * The photo, title and description of each card open that sport's guides page, /guides/sport/<id>
 * (Matthew, 16 Dec 2026). Book now stays a separate link.
 */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

export default function SportsDirectory() {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-7">
      {directoryCards.map((c, i) => (
        <SportCard key={c.id} card={c} first={i === 0} />
      ))}
    </ul>
  );
}

/**
 * One picture card under the sports cards, in the same style, holding both "How it works" and
 * "Booking enquiry" (Matthew, 16 Dec 2026: "only 1 but both in that card").
 */
export function HowItWorksEnquiryCard() {
  const linkClass = `block w-fit cursor-pointer rounded text-lg font-semibold leading-snug tracking-tight text-[#1A1A1A] underline-offset-4 hover:underline sm:text-xl ${focusRing}`;
  return (
    <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-7">
      <li className="group flex flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EDEDED]">
          <Image
            src="/guides/surf-school-accreditation-uk-hero.jpg"
            alt="A surf school group in matching rash vests running down a sunny beach to the sea"
            fill
            sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
            loading="lazy"
            className="object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2 pt-4">
          <Link href="/find-a-coach#how-it-works" className={linkClass}>
            How it works
          </Link>
          <Link href="/find-a-coach#enquire" className={linkClass}>
            Booking enquiry
          </Link>
        </div>
      </li>
    </ul>
  );
}

function SportCard({ card, first }: { card: DirectoryCard; first: boolean }) {
  const alt = sports.find((s) => s.id === card.id)?.alt ?? card.title;
  return (
    <li className="group flex flex-col">
      <Link
        href={`/guides/sport/${card.id}`}
        aria-label={`${card.title} guides`}
        className={`flex flex-1 cursor-pointer flex-col rounded-2xl ${focusRing}`}
      >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EDEDED]">
        <Image
          src={card.image}
          alt={alt}
          fill
          sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
          loading={first ? "eager" : "lazy"}
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
          style={card.position ? { objectPosition: card.position } : undefined}
        />
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <h3 className="text-lg font-semibold leading-snug tracking-tight text-[#1A1A1A] sm:text-xl">{card.title}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#1A1A1A]/65">{card.description}</p>
      </div>
      </Link>
        <Link
          href={`/find-a-coach?sport=${card.id}#enquire`}
          aria-label={`Book now: ${card.title}`}
          className={`mt-5 inline-flex h-11 items-center justify-center self-start rounded-lg bg-[#0E2141] px-7 text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
        >
          Book now
        </Link>
    </li>
  );
}
