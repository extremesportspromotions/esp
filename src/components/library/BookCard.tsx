import type { Book } from "@/data/books";
import EspMarkCard from "./EspMarkCard";

export default function BookCard({ book }: { book: Book }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-surface shadow-xl shadow-black/20">
      <EspMarkCard label="Book" />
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
