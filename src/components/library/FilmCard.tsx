import type { Film } from "@/data/films";
import { youtubeThumb } from "@/data/films";
import EspMarkCard from "./EspMarkCard";

export default function FilmCard({ film }: { film: Film }) {
  const thumb = film.trailerUrl ? youtubeThumb(film.trailerUrl) : undefined;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-surface shadow-xl shadow-black/20">
      {thumb && film.trailerUrl ? (
        <a
          href={film.trailerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block aspect-[16/10] overflow-hidden bg-[#0E2141] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
        >
          {/* Official YouTube trailer thumbnail, loaded remotely — not hosted in the repo. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb}
            alt={`Official trailer picture for ${film.title}`}
            width={480}
            height={360}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </a>
      ) : (
        <EspMarkCard label="Film" />
      )}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="font-display text-base font-bold leading-snug text-[#1C1917] sm:text-xl">
          {film.title} <span className="font-medium text-[#1C1917]/60">({film.year})</span>
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/70 sm:text-sm">{film.details}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#1C1917]">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1917]/55">In the UK</span>
          {film.availability}
        </p>
        {film.trailerUrl ? (
          <a
            href={film.trailerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto pt-4 inline-flex items-center text-sm font-semibold text-[#2F7BFF] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F7BFF]"
          >
            Watch the official trailer
            <span className="sr-only"> for {film.title} (opens in a new tab)</span>
          </a>
        ) : (
          <p className="mt-auto pt-4 text-sm text-[#1C1917]/55">No official trailer link listed.</p>
        )}
      </div>
    </article>
  );
}
