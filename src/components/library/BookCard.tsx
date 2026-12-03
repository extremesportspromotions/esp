import type { Book } from "@/data/books";
import EspMarkCard from "./EspMarkCard";

export default function BookCard({ book }: { book: Book }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-surface shadow-xl shadow-black/20">
      {book.coverUrl ? (
        <a
          href={book.href}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block aspect-[3/4] overflow-hidden bg-[#0E2141] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
        >
          {/* Official Amazon cover, loaded remotely — not hosted in the repo. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={book.coverUrl}
            alt={`Cover of ${book.title}`}
            width={400}
            height={500}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain"
          />
        </a>
      ) : (
        <EspMarkCard label="Book" aspectClass="aspect-[3/4]" />
      )}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="font-display text-base font-bold leading-snug text-[#1C1917] sm:text-xl">{book.title}</h3>
        <p className="mt-1 text-sm text-[#1C1917]/70">{book.author}</p>
        <a
          href={book.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-4 inline-flex items-center text-sm font-semibold text-[#2F7BFF] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
        >
          Buy on Amazon.co.uk
          <span className="sr-only"> for {book.title} (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
