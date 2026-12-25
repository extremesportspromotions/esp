"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { sports } from "@/data/sports";
import { directoryCards, SPORT_CATEGORIES, type DirectoryCard, type SportCategory } from "@/data/sportsDirectory";

/**
 * Sports Directory: three sliding carousels (Land, Sea, Air) plus a featured
 * Tailored Bookings card directly below (Matthew, 22 Dec 2026).
 * Touch-swipeable with CSS scroll-snap on phones, plus prev/next buttons on every screen size.
 */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

export default function SportsDirectory() {
  return (
    <div className="space-y-12 sm:space-y-16">
      {SPORT_CATEGORIES.map((category, catIdx) => {
        const cards = directoryCards.filter((c) => c.category === category.id);
        return (
          <CategoryCarousel
            key={category.id}
            id={category.id}
            title={category.title}
            subtitle={category.subtitle}
            cards={cards}
            eagerFirst={catIdx === 0}
          />
        );
      })}

      {/* Tailored Bookings featured card */}
      <section aria-labelledby="tailored-card-heading" className="pt-2">
        <div className="overflow-hidden rounded-2xl border border-[#0E2141]/15 bg-[#F7F7F7] lg:grid lg:grid-cols-[24rem_1fr]">
          <Link
            href="/tailored-bookings"
            aria-label="Tailored Bookings"
            className={`group relative block aspect-[16/10] w-full overflow-hidden bg-[#0E2141] lg:aspect-auto lg:min-h-[16rem] ${focusRing}`}
          >
            <Image
              src="/sports/mountaineering.jpg"
              alt="Walker looking out over a misty UK mountain valley"
              fill
              sizes="(min-width: 1024px) 384px, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          </Link>
          <div className="flex flex-col justify-center p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#0E2141] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                Bespoke
              </span>
              <span className="text-xs font-medium text-[#1A1A1A]/60">Quoted on request</span>
            </div>
            <h3
              id="tailored-card-heading"
              className="mt-3 text-xl font-bold tracking-tight text-[#1A1A1A] sm:text-2xl"
            >
              Tailored Bookings
            </h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#1A1A1A]/75">
              Planning a multi-sport day across Land, Sea and Air, a weekend trip, a longer training package or a
              corporate team event? Tell us what you have in mind and we&apos;ll build the plan with vetted UK coaches.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/tailored-bookings"
                className={`inline-flex h-11 items-center justify-center rounded-lg bg-[#0E2141] px-6 text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
              >
                Plan a tailored booking
              </Link>
              <Link
                href="/guides/tailored-bookings-guide"
                className={`inline-flex h-11 items-center justify-center rounded-lg border border-[#1A1A1A]/20 bg-white px-5 text-sm font-semibold text-[#0E2141] transition hover:border-[#0E2141] ${focusRing}`}
              >
                Read the guide →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Gentle auto-glide for the Land, Sea and Air carousels (Matthew, 22 Dec 2026).
 * The track holds a second, hidden copy of the cards so the glide loops seamlessly.
 * Auto-glide is switched off when the visitor prefers reduced motion.
 */
const AUTO_SPEED_PX_PER_SEC = 30;
const RESUME_DELAY_MS = 2800;

function CategoryCarousel({
  id,
  title,
  subtitle,
  cards,
  eagerFirst,
}: {
  id: SportCategory;
  title: string;
  subtitle: string;
  cards: DirectoryCard[];
  eagerFirst: boolean;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoGliding, setAutoGliding] = useState(false);
  const looped = !reducedMotion;

  // Shared with the auto-glide effect.
  const holdRef = useRef<() => void>(() => {});
  const releaseRef = useRef<() => void>(() => {});
  const interactingRef = useRef(false);

  /** Distance from the first real card to its copy (one full loop). */
  const loopWidth = useCallback(() => {
    const el = trackRef.current;
    if (!el || !looped) return 0;
    const items = el.querySelectorAll<HTMLElement>(":scope > li");
    if (items.length < cards.length * 2) return 0;
    return items[cards.length].offsetLeft - items[0].offsetLeft;
  }, [cards.length, looped]);

  /** Keep the scroll position inside the first copy so the loop never runs out. */
  const normalise = useCallback(() => {
    const el = trackRef.current;
    const loop = loopWidth();
    if (!el || loop <= 0) return;
    if (el.scrollLeft >= loop) el.scrollLeft -= loop;
  }, [loopWidth]);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    if (looped) {
      // The loop has no ends, so both arrows always work.
      setCanPrev(true);
      setCanNext(true);
      return;
    }
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, [looped]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  // Reduced motion preference (live, in case the visitor changes it).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Auto-glide loop.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || reducedMotion) {
      setAutoGliding(false);
      return;
    }

    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;
    let gliding = false;
    let resumeTimer: number | undefined;
    const holds = new Set<string>();

    const startGlide = () => {
      if (holds.size > 0 || interactingRef.current || gliding) return;
      pos = el.scrollLeft;
      last = performance.now();
      gliding = true;
      // Remove snap straight away (before React re-renders) so it cannot pull the glide back.
      el.classList.remove("snap-x", "snap-mandatory");
      setAutoGliding(true);
    };

    const stopGlide = () => {
      if (!gliding) return;
      gliding = false;
      el.classList.add("snap-x", "snap-mandatory");
      setAutoGliding(false);
    };

    holdRef.current = () => {
      window.clearTimeout(resumeTimer);
      stopGlide();
    };
    releaseRef.current = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(startGlide, RESUME_DELAY_MS);
    };

    // Follow hand scrolling while the glide is paused.
    const onScroll = () => {
      if (!gliding) pos = el.scrollLeft;
    };
    el.addEventListener("scroll", onScroll, { passive: true });

    // Only glide while the carousel is on screen.
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible) {
          holds.delete("offscreen");
          if (holds.size === 0 && !gliding) {
            window.clearTimeout(resumeTimer);
            resumeTimer = window.setTimeout(startGlide, 600);
          }
        } else {
          holds.add("offscreen");
          window.clearTimeout(resumeTimer);
          stopGlide();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!gliding) return;
      const loop = loopWidth();
      if (loop <= 0) return;
      pos += AUTO_SPEED_PX_PER_SEC * dt;
      if (pos >= loop) pos -= loop;
      el.scrollLeft = pos;
    };
    raf = requestAnimationFrame(tick);
    resumeTimer = window.setTimeout(startGlide, 800);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resumeTimer);
      el.removeEventListener("scroll", onScroll);
      io.disconnect();
      holdRef.current = () => {};
      releaseRef.current = () => {};
    };
  }, [reducedMotion, loopWidth]);

  // Pause while the visitor touches, drags, hovers or uses the keyboard inside this carousel.
  const reasonsRef = useRef({ pointer: false, hover: false, focus: false });
  const syncInteraction = () => {
    const r = reasonsRef.current;
    const active = r.pointer || r.hover || r.focus;
    const was = interactingRef.current;
    interactingRef.current = active;
    if (active) holdRef.current();
    else if (was) releaseRef.current();
  };
  const setReason = (key: "pointer" | "hover" | "focus", value: boolean) => {
    reasonsRef.current[key] = value;
    syncInteraction();
  };

  const interactionProps = {
    onPointerDown: () => setReason("pointer", true),
    onPointerUp: () => setReason("pointer", false),
    onPointerCancel: () => setReason("pointer", false),
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setReason("hover", true);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") {
        setReason("pointer", false);
        setReason("hover", false);
      }
    },
    onFocus: (e: React.FocusEvent) => {
      // Keyboard focus pauses; a mouse or tap click on an arrow should not pause for good.
      const t = e.target as HTMLElement;
      if (t.matches?.(":focus-visible")) setReason("focus", true);
    },
    onBlur: (e: React.FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !e.currentTarget.contains(next)) setReason("focus", false);
    },
  };

  /** After a manual move settles, quietly jump back one loop if we are in the copied cards. */
  const settleWrap = useCallback(() => {
    const el = trackRef.current;
    if (!el || !looped) return;
    let lastLeft = el.scrollLeft;
    let still = 0;
    const check = () => {
      if (interactingRef.current) {
        window.setTimeout(check, 150);
        return;
      }
      const left = el.scrollLeft;
      if (Math.abs(left - lastLeft) < 0.5) still += 1;
      else still = 0;
      lastLeft = left;
      if (still >= 2) {
        normalise();
        return;
      }
      window.setTimeout(check, 120);
    };
    window.setTimeout(check, 120);
  }, [looped, normalise]);

  function scrollByCard(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const firstItem = el.querySelector("li");
    const step = firstItem ? firstItem.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    holdRef.current();
    const loop = loopWidth();
    if (loop > 0 && dir === -1 && el.scrollLeft < step - 4) {
      // Going back from the start: jump forward one (identical) loop, then glide back.
      el.scrollLeft += loop;
    }
    el.scrollBy({ left: dir * step, behavior: reducedMotion ? "auto" : "smooth" });
    settleWrap();
    releaseRef.current();
  }

  // Snap points would fight the slow glide on phones, so snap only while the glide is paused.
  const snapClasses = autoGliding ? "" : "snap-x snap-mandatory";

  return (
    <section aria-labelledby={`category-${id}-heading`} data-carousel={id} {...interactionProps}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <h3
              id={`category-${id}-heading`}
              className="text-xl font-bold tracking-tight text-[#0E2141] sm:text-2xl"
            >
              {title}
            </h3>
            <span className="text-xs font-medium text-[#1A1A1A]/55 sm:text-sm">
              {cards.length} sports
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#1A1A1A]/60">{subtitle}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label={`Previous ${title} sports`}
            disabled={!canPrev}
            onClick={() => scrollByCard(-1)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1A1A1A]/15 bg-[#F7F7F7] text-[#0E2141] transition hover:border-[#0E2141] hover:bg-white disabled:pointer-events-none disabled:opacity-30 sm:h-10 sm:w-10 ${focusRing}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Next ${title} sports`}
            disabled={!canNext}
            onClick={() => scrollByCard(1)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1A1A1A]/15 bg-[#F7F7F7] text-[#0E2141] transition hover:border-[#0E2141] hover:bg-white disabled:pointer-events-none disabled:opacity-30 sm:h-10 sm:w-10 ${focusRing}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="-mx-5 sm:-mx-8 lg:-mx-10">
        <ul
          ref={trackRef}
          aria-label={`${title} sports`}
          data-carousel-track={id}
          className={`flex ${snapClasses} scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden sm:scroll-px-8 sm:gap-5 sm:px-8 lg:scroll-px-10 lg:px-10`}
        >
          {cards.map((c, i) => (
            <SportCard key={c.id} card={c} eager={eagerFirst && i < 2} />
          ))}
          {looped &&
            cards.map((c) => <SportCard key={`loop-${c.id}`} card={c} eager={false} clone />)}
        </ul>
      </div>
    </section>
  );
}

function SportCard({ card, eager, clone = false }: { card: DirectoryCard; eager: boolean; clone?: boolean }) {
  const alt = sports.find((s) => s.id === card.id)?.alt ?? card.title;
  return (
    <li
      aria-hidden={clone || undefined}
      className="group flex w-[78%] shrink-0 snap-start flex-col sm:w-[46%] lg:w-[31%] xl:w-[26%]"
    >
      <Link
        href={`/guides/sport/${card.id}`}
        aria-label={`${card.title} guides and prices`}
        tabIndex={clone ? -1 : undefined}
        className={`flex flex-1 cursor-pointer flex-col rounded-2xl ${focusRing}`}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EDEDED]">
          <Image
            src={card.image}
            alt={alt}
            fill
            sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 78vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
            style={card.position ? { objectPosition: card.position } : undefined}
          />
          {/* "Guide" as simple text in the top-left corner of each sport card photo (Matthew, 25 Dec 2026). */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 via-black/10 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-3 text-sm font-semibold tracking-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.8),0_0_6px_rgba(0,0,0,0.45)]"
          >
            Guide
          </span>
        </div>
        <div className="flex flex-1 flex-col pt-3.5">
          <h4 className="text-lg font-semibold leading-snug tracking-tight text-[#1A1A1A] sm:text-xl">{card.title}</h4>
          <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-[#1A1A1A]/65 sm:text-[15px]">{card.description}</p>
        </div>
      </Link>
      {/* Plain link so the homepage reloads and the booking form reads ?sport= and preselects it. */}
      <a
        href={`/?sport=${card.id}#enquire`}
        aria-label={`Find a Coach: ${card.title}`}
        tabIndex={clone ? -1 : undefined}
        className={`mt-4 inline-flex h-11 items-center justify-center self-start rounded-lg bg-[#0E2141] px-6 text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] ${focusRing}`}
      >
        Find a Coach
      </a>
    </li>
  );
}
