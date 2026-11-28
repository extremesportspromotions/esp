"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { sports } from "@/data/sports";
import { ENQUIRY_EMAIL, ENQUIRY_ENDPOINT } from "@/lib/site";
import { startPayment, REFUND_LINE } from "@/lib/payment";
import {
  groupsForPeople,
  MAX_CORPORATE_GROUPS,
  parseCorporateDays,
  corporateFeeSumLine,
} from "@/lib/matchFees";
import PaymentStep from "@/components/PaymentStep";
import {
  BOOKER_OPTIONS,
  TEAM_DAYS,
  TEAM_LEVELS,
  TEAM_NOTES_HINT,
  type Booker,
  type TeamBookingState,
  bookerFromEnquiryType,
  buildTeamPayload,
  initialTeamBooking,
  isTeamBookingComplete,
  isUkPhone,
  parseGroupSize,
  sportNamesFromIds,
  teamAlertBody,
  teamFeeBandKey,
  teamFeeLabel,
} from "@/lib/teamBooking";

const SEND_TIMEOUT_MS = 20000;
const PHONE_ERROR = "Please enter a UK phone number, e.g. 07700 900123";

const fieldClass =
  "w-full rounded-xl border border-[#1C1917]/15 bg-[#1C1917]/5 px-4 py-3 text-[#1C1917] placeholder:text-[#1C1917]/35 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

const chipBase =
  "rounded-full border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const chipIdle = "border-[#1C1917]/20 bg-[#1C1917]/5 text-[#1C1917] hover:border-accent/60 hover:text-accent";
const chipActive = "border-accent bg-accent text-white shadow-md shadow-accent/20";

type SendStatus = "idle" | "sending" | "success" | "error";

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 text-sm text-flame">
      {children}
    </p>
  );
}

export default function TeamBookingForm() {
  const [values, setValues] = useState<TeamBookingState>(initialTeamBooking);
  const [status, setStatus] = useState<SendStatus>("idle");
  const [payRedirect, setPayRedirect] = useState(false);
  const [honey, setHoney] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    const booker = bookerFromEnquiryType(type);
    if (booker) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues((v) => (v.booker ? v : { ...v, booker }));
    }
  }, []);

  const submitted = status === "success";
  const sending = status === "sending";
  const setField = <K extends keyof TeamBookingState>(key: K, value: TeamBookingState[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
  };

  const people = parseGroupSize(values.groupSize);
  const days = parseCorporateDays(values.days);
  const groups = groupsForPeople(people);
  const tooBig = people > 0 && groups > MAX_CORPORATE_GROUPS;
  const sumLine = !tooBig ? corporateFeeSumLine(people, days) : "";
  const canSend = isTeamBookingComplete(values);

  const emailInvalid = emailTouched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());
  const phoneInvalid = Boolean(touched.phone) && !isUkPhone(values.phone);
  const nameMissing = Boolean(touched.name) && !values.name.trim();

  const toggleSport = (id: string) => {
    setValues((v) => ({
      ...v,
      sports: v.sports.includes(id) ? v.sports.filter((s) => s !== id) : [...v.sports, id],
    }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!canSend) {
      setEmailTouched(true);
      setTouched((t) => ({ ...t, name: true, phone: true }));
      return;
    }
    if (honey.trim()) {
      setStatus("success");
      return;
    }

    setStatus("sending");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    const pageUrl = window.location.href;
    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildTeamPayload(values, honey, pageUrl)),
        signal: controller.signal,
      });
      const data: unknown = await res.json().catch(() => null);
      const success =
        typeof data === "object" && data !== null && "success" in data
          ? String((data as { success: unknown }).success) === "true"
          : false;
      const delivered = res.ok && success;
      if (delivered) {
        const sportName = sportNamesFromIds(values.sports).join(", ");
        void fetch("/api/autoreply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: values.name, email: values.email, sport: sportName, _honey: honey }),
          keepalive: true,
        }).catch(() => {});
        void fetch("/api/enquiry-alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(teamAlertBody(values, honey)),
          keepalive: true,
        }).catch(() => {});
      }
      if (delivered) {
        const redirecting = await startPayment(teamFeeBandKey(values), {
          name: values.name,
          email: values.email,
          phone: values.phone,
          sport: sportNamesFromIds(values.sports).join(", "),
          days,
        });
        setPayRedirect(redirecting);
      }
      setStatus(delivered ? "success" : "error");
    } catch {
      setStatus("error");
    } finally {
      window.clearTimeout(timer);
    }
  };

  const reset = () => {
    setPayRedirect(false);
    setStatus("idle");
    setValues(initialTeamBooking);
    setHoney("");
    setEmailTouched(false);
    setTouched({});
  };

  return (
    <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-6 shadow-xl shadow-black/30 backdrop-blur sm:p-8">
      {submitted ? (
        <div role="status" className="flex min-h-[320px] flex-col items-start justify-center gap-3">
          <p className="font-display text-2xl font-bold text-accent">Thanks — we&apos;ll be in touch!</p>
          {payRedirect ? (
            <p className="text-[#1C1917]/75">
              Your enquiry has been sent
              {values.name.trim() ? `, ${values.name.trim()}` : ""}. Taking you to secure payment for your match fee&hellip;
            </p>
          ) : (
            <p className="text-[#1C1917]/75">
              Your enquiry has been sent
              {values.name.trim() ? `, ${values.name.trim()}` : ""}. We&apos;ll email you a secure payment link for your match fee. We start finding your coach as soon as it&apos;s paid. Full refund if we can&apos;t match you within 14 days.
            </p>
          )}
          <button type="button" onClick={reset} className="mt-2 text-sm font-semibold text-accent underline-offset-2 hover:underline">
            Send another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <input
            type="text"
            name="_honey"
            value={honey}
            onChange={(e) => setHoney(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
          />

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#1C1917]">Who&apos;s booking</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Who's booking">
              {BOOKER_OPTIONS.map((opt) => {
                const selected = values.booker === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField("booker", opt.value as Booker)}
                    className={`${chipBase} ${selected ? chipActive : chipIdle}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="organisation" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Organisation name
            </label>
            <input
              id="organisation"
              name="organisation"
              type="text"
              autoComplete="organization"
              value={values.organisation}
              onChange={(e) => setField("organisation", e.target.value)}
              className={fieldClass}
              placeholder="Club, team or company name"
            />
          </div>

          <div>
            <label htmlFor="groupSize" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Group size
            </label>
            <input
              id="groupSize"
              name="groupSize"
              type="number"
              min={1}
              max={50}
              inputMode="numeric"
              value={values.groupSize}
              onChange={(e) => setField("groupSize", e.target.value)}
              className={fieldClass}
              placeholder="How many people?"
            />
            {tooBig && (
              <p className="mt-1.5 text-sm text-[#1C1917]/70">
                For groups larger than {MAX_CORPORATE_GROUPS * 5}, please email{" "}
                <a href={`mailto:${ENQUIRY_EMAIL}`} className="font-semibold text-accent underline-offset-2 hover:underline">
                  {ENQUIRY_EMAIL}
                </a>
                .
              </p>
            )}
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#1C1917]">Which sport(s)</legend>
            <div className="flex flex-wrap gap-2">
              {sports.map((sport) => {
                const selected = values.sports.includes(sport.id);
                return (
                  <button
                    key={sport.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSport(sport.id)}
                    className={`${chipBase} ${selected ? chipActive : chipIdle}`}
                  >
                    {sport.mapLabel ?? sport.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#1C1917]">Number of days</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Number of days">
              {TEAM_DAYS.map((d) => {
                const selected = values.days === String(d);
                return (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField("days", String(d))}
                    className={`${chipBase} min-w-[3rem] ${selected ? chipActive : chipIdle}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="dates" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Preferred dates
            </label>
            <input
              id="dates"
              name="dates"
              type="text"
              value={values.dates}
              onChange={(e) => setField("dates", e.target.value)}
              className={fieldClass}
              placeholder="e.g. 10–12 June, or weekdays in July"
            />
          </div>

          <div>
            <label htmlFor="area" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Area of the UK
            </label>
            <input
              id="area"
              name="area"
              type="text"
              autoComplete="address-level1"
              value={values.area}
              onChange={(e) => setField("area", e.target.value)}
              className={fieldClass}
              placeholder="e.g. Devon, or Manchester"
            />
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#1C1917]">Experience level</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Experience level">
              {TEAM_LEVELS.map((opt) => {
                const selected = values.level === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setField("level", opt.value)}
                    className={`${chipBase} ${selected ? chipActive : chipIdle}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {sumLine && (
            <div className="rounded-xl border border-accent/25 bg-accent/10 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#1C1917]/55">Your ESP match fee</p>
              <p className="mt-1 font-display text-xl font-bold text-[#1C1917]">{sumLine}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#1C1917]/75">
                £99 per group of up to 5, per day. You pay the match fee up front, when you enquire. {REFUND_LINE}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#1C1917]/75">
                Weekend bookings and packages longer than 5 days are priced higher and quoted on request. The coach or club bills you separately for the training.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Anything else
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={values.notes}
              onChange={(e) => setField("notes", e.target.value)}
              className={fieldClass}
              placeholder={TEAM_NOTES_HINT}
            />
            <p className="mt-1.5 text-xs text-[#1C1917]/50">{TEAM_NOTES_HINT}</p>
          </div>

          <div className="rounded-xl border border-[#1C1917]/10 bg-[#1C1917]/5 p-4 text-sm leading-relaxed text-[#1C1917]/75">
            <p>
              Extreme sports carry inherent risk of injury. Training with a professional coach does not remove that risk, but it helps you learn safer technique, use proper equipment, and progress at a pace that fits your level.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#1C1917]/15 bg-[#1C1917]/[0.03] p-4 transition hover:border-accent/40 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
            <input
              type="checkbox"
              name="riskAck"
              checked={values.riskAck}
              onChange={(e) => setField("riskAck", e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#1C1917]/30 bg-[#1C1917]/5 text-accent accent-accent focus:ring-2 focus:ring-accent/40"
            />
            <span className="text-sm font-medium text-[#1C1917]">I understand the risks and want a professional coach</span>
          </label>

          <div>
            <label htmlFor="team-name" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Full name
            </label>
            <input
              id="team-name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={(e) => setField("name", e.target.value)}
              onBlur={() => touch("name")}
              aria-invalid={nameMissing}
              className={fieldClass}
            />
            {nameMissing && <FieldError id="team-name-error">Please enter your name</FieldError>}
          </div>

          <div>
            <label htmlFor="team-email" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Email
            </label>
            <input
              id="team-email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={emailInvalid}
              className={fieldClass}
            />
            {emailInvalid && <FieldError id="team-email-error">Please enter a valid email address</FieldError>}
          </div>

          <div>
            <label htmlFor="team-phone" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Phone
            </label>
            <input
              id="team-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => setField("phone", e.target.value)}
              onBlur={() => touch("phone")}
              aria-invalid={phoneInvalid}
              className={fieldClass}
              placeholder="e.g. 07700 900123"
            />
            {phoneInvalid && <FieldError id="team-phone-error">{PHONE_ERROR}</FieldError>}
          </div>

          <PaymentStep feeLabel={teamFeeLabel(values)} />

          {status === "error" && (
            <p className="text-sm text-flame" role="alert">
              Sorry, we couldn&apos;t send your enquiry. Please try again, or email{" "}
              <a href={`mailto:${ENQUIRY_EMAIL}`} className="font-semibold underline-offset-2 hover:underline">
                {ENQUIRY_EMAIL}
              </a>
              .
            </p>
          )}

          <button
            type="submit"
            disabled={sending || !canSend}
            className="w-full rounded-full bg-accent px-8 py-3.5 font-bold text-white transition hover:bg-[#0E2141] disabled:opacity-60"
          >
            {sending ? "Sending…" : "Send enquiry"}
          </button>
          <p className="text-center text-xs text-[#1C1917]/50">
            See{" "}
            <Link href="/corporate-teams" className="font-semibold text-accent underline-offset-2 hover:underline">
              Corporate and Teams
            </Link>{" "}
            for the day packages and what the fee covers.
          </p>
        </form>
      )}
    </div>
  );
}
