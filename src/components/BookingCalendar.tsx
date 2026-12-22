"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Tap-to-pick booking calendar (Matthew, 22 Dec 2026): "Dates are completed by
 * calendar so they add how many days they desire." Each tap selects or clears a
 * day, so one day, several days in a row or separate dates all work.
 */

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Local date as "YYYY-MM-DD" (sorts in date order as text). */
export function toIsoDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "14 Jan, 15 Jan, 16 Jan 2027" (the year is shown on each date only if the dates span more than one year). */
export function formatSelectedDates(dates: string[]): string {
  const sorted = [...dates].sort();
  const years = new Set(sorted.map((d) => d.slice(0, 4)));
  const parts = sorted.map((iso) => {
    const d = fromIsoDate(iso);
    const base = `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
    return years.size > 1 ? `${base} ${d.getFullYear()}` : base;
  });
  if (years.size === 1 && sorted.length) parts[parts.length - 1] += ` ${sorted[0].slice(0, 4)}`;
  return parts.join(", ");
}

export function datesSummary(dates: string[]): string {
  if (!dates.length) return "";
  return `${dates.length} ${dates.length === 1 ? "day" : "days"} selected: ${formatSelectedDates(dates)}`;
}

export default function BookingCalendar({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (dates: string[]) => void;
}) {
  // "Today" is only known in the browser, so the server and first client render match.
  const [todayIso, setTodayIso] = useState<string | null>(null);
  const [view, setView] = useState<{ year: number; month: number } | null>(null);

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayIso(toIsoDate(now));
    setView({ year: now.getFullYear(), month: now.getMonth() });
  }, []);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const toggle = (iso: string) => {
    const next = selectedSet.has(iso) ? selected.filter((d) => d !== iso) : [...selected, iso];
    onChange(next.sort());
  };

  const move = (delta: number) => {
    setView((v) => {
      if (!v) return v;
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const today = todayIso ? fromIsoDate(todayIso) : null;
  const atCurrentMonth =
    !view || !today || (view.year === today.getFullYear() && view.month === today.getMonth());

  const cells: (number | null)[] = [];
  if (view) {
    const firstWeekday = (new Date(view.year, view.month, 1).getDay() + 6) % 7; // Monday first
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  }

  const navBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1A1A1A]/15 bg-white text-lg font-semibold text-[#0E2141] transition hover:border-[#0E2141] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]";

  return (
    <div data-booking-calendar>
      <p id="booking-dates-label" className="mb-1 block text-sm font-medium text-[#1A1A1A]">
        Dates
      </p>
      <p className="mb-3 text-sm text-[#1A1A1A]/60">Tap each day you want to book. Tap again to remove it.</p>
      <div
        role="group"
        aria-labelledby="booking-dates-label"
        className="rounded-xl border border-[#1A1A1A]/15 bg-white p-3 sm:max-w-md sm:p-4"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <button type="button" onClick={() => move(-1)} disabled={atCurrentMonth} aria-label="Previous month" className={navBtn}>
            <span aria-hidden="true">‹</span>
          </button>
          <p className="text-base font-bold text-[#0E2141]" aria-live="polite">
            {view ? `${MONTHS[view.month]} ${view.year}` : "\u00a0"}
          </p>
          <button type="button" onClick={() => move(1)} disabled={!view} aria-label="Next month" className={navBtn}>
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#1A1A1A]/55" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {view && todayIso
            ? cells.map((day, i) => {
                if (day === null) return <span key={`blank-${i}`} aria-hidden="true" />;
                const iso = toIsoDate(new Date(view.year, view.month, day));
                const past = iso < todayIso;
                const isSelected = selectedSet.has(iso);
                const isToday = iso === todayIso;
                const label = `${WEEKDAYS[(new Date(view.year, view.month, day).getDay() + 6) % 7]} ${day} ${MONTHS[view.month]} ${view.year}`;
                return (
                  <button
                    key={iso}
                    type="button"
                    data-date={iso}
                    disabled={past}
                    aria-pressed={isSelected}
                    aria-label={label}
                    onClick={() => toggle(iso)}
                    className={`flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0E2141] ${
                      past
                        ? "cursor-not-allowed text-[#1A1A1A]/25"
                        : isSelected
                          ? "bg-[#0E2141] text-white hover:bg-[#0E2141]"
                          : `bg-[#F7F7F7] text-[#1A1A1A] hover:bg-[#0E2141]/10 ${isToday ? "ring-1 ring-inset ring-[#0E2141]/50" : ""}`
                    }`}
                  >
                    {day}
                  </button>
                );
              })
            : Array.from({ length: 35 }, (_, i) => <span key={i} className="h-10" aria-hidden="true" />)}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <p data-dates-summary aria-live="polite" className="text-sm font-semibold text-[#1A1A1A]">
          {selected.length ? datesSummary(selected) : "No dates selected yet"}
        </p>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-sm font-semibold text-[#0E2141] underline underline-offset-2 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]"
          >
            Clear dates
          </button>
        )}
      </div>
      <input type="hidden" name="dates" value={selected.join(",")} />
    </div>
  );
}
