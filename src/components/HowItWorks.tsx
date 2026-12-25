"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Step = {
  step: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  note?: string;
};

// Wording taken verbatim from Matthew's "How our booking system works" sheet (25 Dec 2026).
// Photos are the four step visuals from the same sheet.
const steps: Step[] = [
  {
    step: "01",
    title: "Submit Enquiry",
    body: "Tell us what you want. Complete a short enquiry for solo training or group events. Pay our £19.99 per person fee for our matching service.",
    image: "/images/how-it-works/step-1-submit-enquiry.jpg",
    alt: "A customer completing an online enquiry form on a laptop at home",
    note: "Full refund if we can't match you within 14 days.",
  },
  {
    step: "02",
    title: "ESP Organises",
    body: "We research, locate, contact and coordinate suitable providers through our network. Once you are satisfied with the match, we make the introduction and remove the fuss.",
    image: "/images/how-it-works/step-2-esp-organises.jpg",
    alt: "An ESP coordinator wearing a headset, arranging bookings at a computer",
  },
  {
    step: "03",
    title: "Payment",
    body: "You pay the provider / coaching directly for their services.",
    image: "/images/how-it-works/step-3-payments.jpg",
    alt: "A customer paying by card on a secure card payment terminal",
  },
  {
    step: "04",
    title: "Your Experience",
    body: "You begin your training or group event with the appropriate coaching. Everything is arranged around your requirements so you can focus on the activity.",
    image: "/images/how-it-works/step-4-your-experience.jpg",
    alt: "Two tandem skydivers smiling as they freefall above the clouds",
  },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

// Swipeable step carousel matching the sport card carousels (preview, 25 Dec 2026).
// Wording, photos and the closing tagline are unchanged.
export default function HowItWorks() {
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  // While an arrow or dot move is animating, keep the chosen step as the active one.
  const pendingRef = useRef<number | null>(null);
  const pendingTimer = useRef<number | undefined>(undefined);

  const items = useCallback(() => {
    const el = trackRef.current;
    return el ? Array.from(el.querySelectorAll<HTMLElement>(":scope > li[data-step]")) : [];
  }, []);

  /** Scroll position that brings step i to the left edge (clamped to the end of the track). */
  const targetFor = useCallback(
    (i: number) => {
      const el = trackRef.current;
      const list = items();
      if (!el || list.length === 0) return 0;
      const max = el.scrollWidth - el.clientWidth;
      return Math.max(0, Math.min(max, list[i].offsetLeft - list[0].offsetLeft));
    },
    [items],
  );

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const atStart = el.scrollLeft <= 2;
    const atEnd = max > 2 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setCanPrev(!atStart);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    if (pendingRef.current !== null) return;
    const list = items();
    // At the end of the track the last step is the active one, even on wider screens
    // where several steps share the same end position.
    if (atEnd) {
      setActive(list.length - 1);
      return;
    }
    if (atStart) {
      setActive(0);
      return;
    }
    let best = 0;
    let bestDist = Infinity;
    list.forEach((_, i) => {
      const d = Math.abs(targetFor(i) - el.scrollLeft);
      if (d < bestDist - 1) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }, [items, targetFor]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    sync();
    const onScroll = () => sync();
    const clearPending = () => {
      pendingRef.current = null;
      window.clearTimeout(pendingTimer.current);
      sync();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", clearPending);
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", clearPending);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(pendingTimer.current);
    };
  }, [sync]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Arrows move to the next distinct resting position. On wider screens the later
  // steps share the end position, so stepping by index alone would not move back.
  const stepBy = useCallback(
    (dir: 1 | -1) => {
      const el = trackRef.current;
      if (!el) return;
      const here = el.scrollLeft;
      const stops = steps.map((_, i) => targetFor(i));
      let target: number;
      let index: number;
      if (dir === 1) {
        index = stops.findIndex((t) => t > here + 2);
        if (index === -1) index = steps.length - 1;
        target = stops[index];
      } else {
        index = -1;
        stops.forEach((t, i) => {
          if (t < here - 2) index = i;
        });
        if (index === -1) index = 0;
        target = stops[index];
      }
      // Landing at the end of the track lights the last dot.
      const max = el.scrollWidth - el.clientWidth;
      if (max > 2 && target >= max - 2) index = steps.length - 1;
      pendingRef.current = index;
      setActive(index);
      el.scrollTo({ left: target, behavior: reducedMotion ? "auto" : "smooth" });
      window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(() => {
        pendingRef.current = null;
        sync();
      }, 900);
    },
    [reducedMotion, sync, targetFor],
  );

  const goTo = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!el) return;
      const next = Math.max(0, Math.min(steps.length - 1, i));
      pendingRef.current = next;
      setActive(next);
      el.scrollTo({ left: targetFor(next), behavior: reducedMotion ? "auto" : "smooth" });
      window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(() => {
        pendingRef.current = null;
        sync();
      }, 900);
    },
    [reducedMotion, sync, targetFor],
  );

  return (
    <section id="how-it-works" className="scroll-mt-28 bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">
              How it works
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-[#1A1A1A] sm:text-3xl">
              How our booking system works
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous step"
              aria-controls="how-it-works-track"
              disabled={!canPrev}
              onClick={() => stepBy(-1)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1A1A1A]/15 bg-[#F7F7F7] text-[#0E2141] transition hover:border-[#0E2141] hover:bg-white disabled:pointer-events-none disabled:opacity-30 sm:h-10 sm:w-10 ${focusRing}`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next step"
              aria-controls="how-it-works-track"
              disabled={!canNext}
              onClick={() => stepBy(1)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1A1A1A]/15 bg-[#F7F7F7] text-[#0E2141] transition hover:border-[#0E2141] hover:bg-white disabled:pointer-events-none disabled:opacity-30 sm:h-10 sm:w-10 ${focusRing}`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="-mx-4 mt-5 sm:-mx-6">
          <ol
            id="how-it-works-track"
            ref={trackRef}
            aria-label="How our booking system works, steps 1 to 4"
            data-how-it-works-track
            className="flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-1 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden sm:scroll-px-6 sm:gap-4 sm:px-6"
          >
            {steps.map((s, i) => (
              <li
                key={s.step}
                data-step={s.step}
                aria-label={`Step ${i + 1} of ${steps.length}`}
                className="relative flex w-[82vw] max-w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-[#1A1A1A]/10 bg-white sm:w-[46%] sm:max-w-none lg:w-[37%]"
              >
                <div className="relative aspect-[16/9] w-full bg-[#F7F7F7]">
                  <Image
                    src={s.image}
                    alt={s.alt}
                    fill
                    sizes="(min-width: 1024px) 420px, (min-width: 640px) 46vw, 310px"
                    className="object-cover object-center"
                  />
                </div>
                <div className="flex flex-1 flex-col px-4 py-3.5 sm:p-5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-sm font-semibold tracking-[0.12em] text-[#0E2141]/60">
                      {s.step}
                    </span>
                    <h3 className="text-base font-semibold text-[#0E2141] sm:text-lg">{s.title}</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#1A1A1A]/70 sm:text-[15px]">{s.body}</p>
                  {s.note && (
                    <p
                      data-fee-note
                      className="mt-3 rounded-md bg-[#0E2141]/[0.06] px-3 py-1.5 text-sm font-semibold leading-snug text-[#0E2141]"
                    >
                      {s.note}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1" role="group" aria-label="Choose a step">
          {steps.map((s, i) => (
            <button
              key={s.step}
              type="button"
              aria-label={`Go to step ${s.step}: ${s.title}`}
              aria-current={active === i ? "step" : undefined}
              onClick={() => goTo(i)}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${focusRing}`}
            >
              <span
                aria-hidden
                className={`block h-2 w-2 rounded-full transition-colors ${
                  active === i ? "bg-[#0E2141]" : "bg-[#1A1A1A]/25"
                }`}
              />
            </button>
          ))}
        </div>

        <p
          data-how-it-works-tagline
          className="mt-4 text-center text-sm font-medium leading-relaxed text-[#1A1A1A]/75 sm:mt-5 sm:text-base"
        >
          ESP matches and organises your sports training and events. Direct, efficient, no fuss.
        </p>
      </div>
    </section>
  );
}
