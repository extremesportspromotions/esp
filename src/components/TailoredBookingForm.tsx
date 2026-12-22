"use client";

import { FormEvent, useId, useState } from "react";
import { directoryCards, SPORT_CATEGORIES } from "@/data/sportsDirectory";
import { ENQUIRY_EMAIL, ENQUIRY_ENDPOINT } from "@/lib/site";

const DURATIONS = [
  { value: "Single day (multi-sport or bespoke)", label: "Single day (multi-sport or bespoke)" },
  { value: "Weekend (2 days)", label: "Weekend (2 days)" },
  { value: "Multi-day / longer package", label: "Multi-day / longer package" },
  { value: "Corporate / team event", label: "Corporate / team event" },
] as const;

const LEVELS = ["Mixed abilities", "Beginners", "Intermediate", "Experienced"] as const;

const CALL_TIMES = ["Morning", "Afternoon", "Evening", "Any time"] as const;

const inputCls =
  "w-full rounded-xl border border-[#1A1A1A]/15 bg-white px-4 py-3 text-base text-[#1A1A1A] placeholder:text-[#1A1A1A]/40 focus:border-[#0E2141] focus:outline-none focus:ring-2 focus:ring-[#0E2141]/15";

const labelCls = "mb-1.5 block text-sm font-semibold text-[#1A1A1A]";

export default function TailoredBookingForm() {
  const headingId = useId();
  const [selectedSports, setSelectedSports] = useState<string[]>([]);
  const [duration, setDuration] = useState<string>(DURATIONS[0].value);
  const [groupSize, setGroupSize] = useState("2");
  const [level, setLevel] = useState<string>(LEVELS[0]);
  const [location, setLocation] = useState("");
  const [dates, setDates] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [callTime, setCallTime] = useState<string>("Any time");
  const [under18, setUnder18] = useState(false);
  const [riskAck, setRiskAck] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  function toggleSport(title: string) {
    setSelectedSports((prev) => (prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (selectedSports.length === 0) {
      setError("Please pick at least one sport so we know what to plan.");
      return;
    }
    if (!name.trim() || !email.trim() || !phone.trim() || !location.trim()) {
      setError("Please fill in your name, email, UK phone number and preferred location.");
      return;
    }
    if (!riskAck) {
      setError("Please confirm that you understand extreme sports carry real risks.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Tailored booking enquiry — ${selectedSports.slice(0, 3).join(", ")}`,
          "Booking type": "Tailored booking",
          "Match fee": "Quoted on request",
          Sports: selectedSports.join(", "),
          Duration: duration,
          "Group size": groupSize,
          "Experience level": level,
          "Preferred location": location,
          "Preferred dates": dates || "Flexible",
          "Under 18s included": under18 ? "Yes (parent/guardian required)" : "No",
          "Goals and details": notes || "Not provided",
          Name: name,
          Email: email,
          Phone: phone,
          "Best time to call": callTime,
          Page: typeof window !== "undefined" ? window.location.href : "/tailored-bookings",
        }),
      });
      if (!res.ok) throw new Error("Submission failed");
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <section aria-labelledby={headingId} className="rounded-2xl border border-[#0E2141]/15 bg-[#F7F7F7] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E2141]">Enquiry received</p>
        <h2 id={headingId} className="mt-2 text-2xl font-bold text-[#1A1A1A]">
          Thanks — we&apos;ve got your tailored booking request
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#1A1A1A]/75">
          We&apos;ll review your sports, dates and group details, check qualified UK coaches and centres, and come back
          to you with a clear plan and quote before you commit to anything.
        </p>
      </section>
    );
  }

  return (
    <section id="tailored-enquiry" aria-labelledby={headingId} className="rounded-2xl border border-[#1A1A1A]/12 bg-[#F7F7F7] p-5 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E2141]">Request a quote</p>
      <h2 id={headingId} className="mt-1 text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
        Tell us what you want to plan
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#1A1A1A]/70 sm:text-base">
        Tailored bookings, weekend trips and longer packages are quoted on request. There is nothing to pay on this
        form — we send you a clear plan and quote first.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-6" noValidate>
        <fieldset>
          <legend className={labelCls}>1. Choose one or more sports</legend>
          <div className="mt-2 space-y-4">
            {SPORT_CATEGORIES.map((cat) => {
              const items = directoryCards.filter((c) => c.category === cat.id);
              return (
                <div key={cat.id}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1A1A]/60">{cat.title}</p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => {
                      const active = selectedSports.includes(item.title);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleSport(item.title)}
                          aria-pressed={active}
                          className={`rounded-lg border px-3 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141] ${
                            active
                              ? "border-[#0E2141] bg-[#0E2141] text-white"
                              : "border-[#1A1A1A]/15 bg-white text-[#1A1A1A] hover:border-[#0E2141]/50"
                          }`}
                        >
                          {item.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tb-duration" className={labelCls}>2. Format / length</label>
            <select id="tb-duration" value={duration} onChange={(e) => setDuration(e.target.value)} className={inputCls}>
              {DURATIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tb-group" className={labelCls}>3. Number of people</label>
            <input
              id="tb-group"
              type="number"
              min={1}
              max={50}
              value={groupSize}
              onChange={(e) => setGroupSize(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tb-level" className={labelCls}>4. Experience level</label>
            <select id="tb-level" value={level} onChange={(e) => setLevel(e.target.value)} className={inputCls}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tb-dates" className={labelCls}>5. Ideal dates or month</label>
            <input
              id="tb-dates"
              type="text"
              value={dates}
              onChange={(e) => setDates(e.target.value)}
              placeholder="e.g. June 2027, a Saturday in May, flexible"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="tb-location" className={labelCls}>6. Preferred UK area (and how far you can travel)</label>
          <input
            id="tb-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Devon & Cornwall, North Wales, anywhere in the UK"
            className={inputCls}
            required
          />
        </div>

        <div>
          <label htmlFor="tb-notes" className={labelCls}>7. Tell us about your plan or goals</label>
          <textarea
            id="tb-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share anything helpful — multi-sport ideas, company invoice needs, accessibility or specific goals."
            className={inputCls}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tb-name" className={labelCls}>Your full name</label>
            <input id="tb-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
          </div>
          <div>
            <label htmlFor="tb-email" className={labelCls}>Email address</label>
            <input id="tb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} required />
          </div>
          <div>
            <label htmlFor="tb-phone" className={labelCls}>UK phone number</label>
            <input id="tb-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 07700 900123" className={inputCls} required />
          </div>
          <div>
            <label htmlFor="tb-call" className={labelCls}>Best time to call</label>
            <select id="tb-call" value={callTime} onChange={(e) => setCallTime(e.target.value)} className={inputCls}>
              {CALL_TIMES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#1A1A1A]/10 bg-white p-4 text-sm text-[#1A1A1A]/80">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={under18}
              onChange={(e) => setUnder18(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#1A1A1A]/30 accent-[#0E2141]"
            />
            <span>
              Someone in the group is under 18 (under-18s need a parent or guardian&apos;s consent, and a parent or
              guardian must travel with them to the club).
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={riskAck}
              onChange={(e) => setRiskAck(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#1A1A1A]/30 accent-[#0E2141]"
              required
            />
            <span>
              I understand that extreme sports carry real risks and that all sessions run under the club or coach&apos;s
              safety and medical rules.
            </span>
          </label>
        </div>

        {error ? <p className="text-sm font-semibold text-red-700" role="alert">{error}</p> : null}
        {status === "failed" ? (
          <p className="text-sm text-red-700" role="alert">
            Something went wrong sending the form. Please email us directly at{" "}
            <a href={`mailto:${ENQUIRY_EMAIL}`} className="underline">{ENQUIRY_EMAIL}</a>.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-12 items-center justify-center rounded-lg bg-[#0E2141] px-8 text-base font-semibold text-white transition hover:bg-[#1B3A6B] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]"
        >
          {status === "sending" ? "Sending request…" : "Request a tailored quote"}
        </button>
      </form>
    </section>
  );
}
