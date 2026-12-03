import type { Metadata } from "next";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import GuidesHeader from "@/components/guides/GuidesHeader";
import FilmCard from "@/components/library/FilmCard";
import ShelfGrid from "@/components/library/ShelfGrid";
import { filmCount, filmShelves } from "@/data/films";

const title = "Films and documentaries";
const description =
  "A library of extreme sports films and documentaries, with official trailers and where to watch them in the UK.";

export const metadata: Metadata = {
  title: `${title} | Extreme Sports Promotions`,
  description,
  alternates: { canonical: "/films" },
  openGraph: { title, description, type: "website", url: "/films" },
  twitter: { card: "summary", title, description },
};

export default function FilmsLibraryPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex-1">
        <GuidesHeader
          eyebrow="ESP Library"
          title="Films and documentaries"
          tagline="Trailers and where to watch them in the UK."
          intro="A curated collection of extreme sports films and documentaries. Where an official trailer is listed, you can watch it here. UK availability is as of December 2026."
        >
          <nav aria-label="Also in this library" className="mt-6 text-sm font-medium text-[#1C1917]">
            <Link
              href="/books"
              className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
            >
              ← Books library
            </Link>
          </nav>
        </GuidesHeader>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Jump to a section" className="mb-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#1C1917]/55">Jump to a section</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-2">
              {filmShelves.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#shelf-${s.id}`}
                    className="text-sm font-medium text-[#1C1917] underline-offset-2 hover:text-[#2F7BFF] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
                  >
                    {s.name}
                    <span className="ml-1 text-[#1C1917]/50">{s.films.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-sm text-[#1C1917]/60">
            {filmCount} {filmCount === 1 ? "title" : "titles"}
          </p>
          <div className="mt-10 space-y-16 sm:space-y-24">
            {filmShelves.map((shelf) => (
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
                    {shelf.films.length} {shelf.films.length === 1 ? "title" : "titles"}
                  </p>
                </div>
                <ShelfGrid
                  labelledBy={`shelf-heading-${shelf.id}`}
                  items={shelf.films.map((film) => ({
                    key: `${film.title}-${film.year}`,
                    node: <FilmCard film={film} />,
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
