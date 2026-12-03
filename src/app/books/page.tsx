import type { Metadata } from "next";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import GuidesHeader from "@/components/guides/GuidesHeader";
import BookCard from "@/components/library/BookCard";
import ShelfGrid from "@/components/library/ShelfGrid";
import { bookCount, bookShelves } from "@/data/books";

const title = "Books library";
const description =
  "A curated library of books on extreme sports, organised by sport. Find a title and buy it on Amazon.co.uk.";

export const metadata: Metadata = {
  title: `${title} | Extreme Sports Promotions`,
  description,
  alternates: { canonical: "/books" },
  openGraph: { title, description, type: "website", url: "/books" },
  twitter: { card: "summary", title, description },
};

export default function BooksLibraryPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex-1">
        <GuidesHeader
          eyebrow="ESP Library"
          title="Books library"
          tagline="A tidy shelf for every sport."
          intro="A curated collection of books on extreme sports, organised by sport. Pick a title and buy it on Amazon.co.uk."
        >
          <nav aria-label="Also in this library" className="mt-6 text-sm font-medium text-[#1C1917]">
            <Link
              href="/films"
              className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
            >
              Films and documentaries →
            </Link>
          </nav>
        </GuidesHeader>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Jump to a sport" className="mb-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#1C1917]/55">Jump to a sport</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-2">
              {bookShelves.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#shelf-${s.id}`}
                    className="text-sm font-medium text-[#1C1917] underline-offset-2 hover:text-[#2F7BFF] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
                  >
                    {s.name}
                    <span className="ml-1 text-[#1C1917]/50">{s.books.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-sm text-[#1C1917]/60">
            {bookCount} {bookCount === 1 ? "book" : "books"}
          </p>
          <div className="mt-10 space-y-16 sm:space-y-24">
            {bookShelves.map((shelf) => (
              <section
                key={shelf.id}
                id={`shelf-${shelf.id}`}
                aria-labelledby={`shelf-heading-${shelf.id}`}
                className="scroll-mt-24"
              >
                <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-[#C9A96A] pb-2">
                  <h2
                    id={`shelf-heading-${shelf.id}`}
                    className="font-display text-2xl font-bold text-[#1C1917] sm:text-3xl"
                  >
                    {shelf.name}
                  </h2>
                  <p className="shrink-0 text-sm text-[#1C1917]/60">
                    {shelf.books.length} {shelf.books.length === 1 ? "book" : "books"}
                  </p>
                </div>
                <ShelfGrid
                  labelledBy={`shelf-heading-${shelf.id}`}
                  items={shelf.books.map((book) => ({
                    key: book.href,
                    node: <BookCard book={book} />,
                  }))}
                />
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
