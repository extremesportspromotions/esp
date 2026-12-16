"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { sports } from "@/data/sports";
import { directoryCards, type DirectoryCard } from "@/data/sportsDirectory";
import HowItWorks from "@/components/HowItWorks";
import ContactForm from "@/components/ContactForm";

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
 * Clicking the picture, "How it works" or "Booking enquiry" opens the card on the homepage and shows
 * the same "How it works" section and the same booking enquiry form as /find-a-coach inside it
 * (Matthew, 16 Dec 2026: "when I click it then inside the card are those 2 sections"). Closed by default.
 * Clicking again closes it. It no longer links to /find-a-coach.
 */
export function HowItWorksEnquiryCard() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggle = () => setOpen((o) => !o);
  const labelClass = `block w-fit cursor-pointer rounded text-left text-lg font-semibold leading-snug tracking-tight text-[#1A1A1A] underline-offset-4 hover:underline sm:text-xl ${focusRing}`;
  // When open, the card spans the whole sports grid so the form is usable on a phone; the picture and
  // labels stay the size of one sport card.
  const cardWidth = open
    ? "sm:max-w-[calc(50%-0.75rem)] lg:max-w-[calc(33.333%-1rem)] xl:max-w-[calc(25%-1.3125rem)]"
    : "";
  return (
    <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-7">
      <li className={`group flex flex-col ${open ? "sm:col-span-2 lg:col-span-3 xl:col-span-4" : ""}`}>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="How it works and booking enquiry"
          className={`block w-full cursor-pointer rounded-2xl ${cardWidth} ${focusRing}`}
        >
          <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EDEDED]">
            <Image
              src="/guides/surf-school-accreditation-uk-hero.jpg"
              alt="A surf school group in matching rash vests running down a sunny beach to the sea"
              fill
              sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
              loading="lazy"
              className="object-cover"
            />
          </span>
        </button>
        <div className={`flex flex-1 flex-col gap-2 pt-4 ${cardWidth}`}>
          <button type="button" onClick={toggle} aria-expanded={open} aria-controls={panelId} className={labelClass}>
            How it works
          </button>
          <button type="button" onClick={toggle} aria-expanded={open} aria-controls={panelId} className={labelClass}>
            Booking enquiry
          </button>
          {open && (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={panelId}
              className={`mt-1 block w-fit cursor-pointer rounded text-left text-sm font-semibold text-[#1A1A1A]/65 underline underline-offset-4 hover:text-[#1A1A1A] ${focusRing}`}
            >
              Close
            </button>
          )}
        </div>
        {open && (
          <div id={panelId} className="mt-6 overflow-hidden rounded-2xl border border-[#1A1A1A]/10">
            <HowItWorks />
            <ContactForm />
          </div>
        )}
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
