"use client";

import Link from "next/link";
import { FormEvent, useEffect, useId, useMemo, useState } from "react";
import { sports } from "@/data/sports";
import { ENQUIRY_EMAIL, ENQUIRY_ENDPOINT } from "@/lib/site";
import { paymentStatusLabel, startPayment, REFUND_LINE, FEE_COVERS } from "@/lib/payment";
import { MATCH_FEE_PRICES } from "@/lib/matchFees";
import PaymentStep from "@/components/PaymentStep";
import {
  BUDGETS, EXPERIENCE, GOAL_MAX, MEDICAL_CONSENT, MEDICAL_CONSENT_UNDER18, MEDICAL_EMAIL_FALLBACK_NOTE, MEDICAL_EMAIL_GIVEN,
  MEDICAL_EMAIL_NONE, MEDICAL_EMAIL_NOT_ASKED, MEDICAL_FORMS_NOTE, MEDICAL_GROUP_NOTE, MEDICAL_HELPER, MEDICAL_LABEL, MEDICAL_MAX,
  MEDICAL_PRIVATE_NOTE, datesText, isIsoDay, labelOf,
} from "@/lib/enquiryDetail";

const TOTAL_STEPS = 6;

const LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

const AGE_BANDS = [
  { value: "under-18", label: "Under 18" },
  { value: "18-24", label: "18–24" },
  { value: "25-34", label: "25–34" },
  { value: "35-44", label: "35–44" },
  { value: "45-54", label: "45–54" },
  { value: "55-plus", label: "55+" },
] as const;

const UNDER_18 = "under-18";

const UNDER_18_NOTE =
  "Under 18? You'll need a parent or guardian's consent, and they must travel with you to the club.";

const UNDER_18_MUST_ENQUIRE =
  "If the student is under 18, a parent or guardian must make this enquiry";

const isEmail = (raw: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());

const TRAVEL_OPTIONS = [
  { value: "50-miles", label: "Up to 50 miles" },
  { value: "100-miles", label: "Up to 100 miles" },
  { value: "anywhere-uk", label: "Anywhere in the UK", tag: "Recommended" },
] as const;

const CALL_TIMES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "any", label: "Any time" },
] as const;

const PHONE_ERROR = "Please enter a UK phone number, e.g. 07700 900123";

/**
 * UK phone numbers: 07 mobiles (11 digits), 01/02 landlines (10 or 11 digits)
 * and 03 numbers (11 digits), written with 0 or +44 (also +44 (0)…).
 * Spaces, dashes and brackets are ignored.
 */
function normaliseUkPhone(raw: string): string | null {
  let n = raw.replace(/[\s\-()]/g, "");
  if (n.startsWith("+440")) n = `0${n.slice(4)}`;
  else if (n.startsWith("+44")) n = `0${n.slice(3)}`;
  return /^(?:07\d{9}|0[12]\d{8,9}|03\d{9})$/.test(n) ? n : null;
}

const isUkPhone = (raw: string) => normaliseUkPhone(raw) !== null;

const PRIVATE_MATCH_FEES = [
  { value: "experience-day", label: "Experience day, one person, one day - £19" },
  { value: "become-qualified", label: "Training, one person, one course - £49" },
] as const;

const CORPORATE_MATCH_FEES = [
  { value: "corporate-teams", label: "Team or club" },
  { value: "corporate-company", label: "Company" },
] as const;

const SOLO_GROUP_OPTIONS = [
  { value: "solo", label: "Solo" },
  { value: "group", label: "Group" },
] as const;

const DAY_OPTIONS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
] as const;

/** /?type=group#enquire, plus aliases from the Group bookings page and older links. */
const GROUP_ENQUIRY_TYPES = new Set(["group", "team", "company", "corporate"]);

const PRIVATE_FEE_VALUES = new Set<string>(PRIVATE_MATCH_FEES.map((f) => f.value));

/** Booking reference for the HQ inbox and Stripe. Empty if the browser can't make one. */
function newRef(): string {
  try {
    return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : "";
  } catch {
    return "";
  }
}

function parseGroupSize(raw: string): number {
  const n = Number.parseInt(raw, 10);
  return Number.isInteger(n) && n >= 1 && n <= 50 ? n : 0;
}

function resolvedFeeBand(values: QuizState, groupMode: boolean): string {
  if (!groupMode) return values.matchFee;
  if (values.matchFee === "corporate-teams" || values.matchFee === "corporate-company") return values.matchFee;
  return "";
}

function feeLabelFor(values: QuizState, groupMode: boolean): string {
  if (!groupMode) {
    const band = resolvedFeeBand(values, false);
    return (band && MATCH_FEE_PRICES[band]?.name) || labelFor(PRIVATE_MATCH_FEES, values.matchFee);
  }
  if (parseGroupSize(values.groupSize) > 5) return "Quoted on request";
  return MATCH_FEE_PRICES[values.matchFee]?.name || "Group booking, up to 5 people: £99";
}

type QuizState = {
  sport: string;
  level: string;
  goal: string;
  ageBand: string;
  experience: string;
  ageYears: string;
  groupUnder18: string;
  postcode: string;
  datesFrom: string;
  datesTo: string;
  datesFlexible: boolean;
  budget: string;
  medicalText: string;
  medicalConsent: boolean;
  location: string;
  travel: string;
  matchFee: string;
  groupSize: string;
  organisation: string;
  days: string;
  riskAck: boolean;
  guardianConsent: boolean;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  name: string;
  email: string;
  phone: string;
  callTime: string;
};

const initial: QuizState = {
  sport: "",
  level: "",
  goal: "",
  ageBand: "",
  experience: "",
  ageYears: "",
  groupUnder18: "",
  postcode: "",
  datesFrom: "",
  datesTo: "",
  datesFlexible: false,
  budget: "",
  medicalText: "",
  medicalConsent: false,
  location: "",
  travel: "anywhere-uk",
  matchFee: "",
  groupSize: "",
  organisation: "",
  days: "",
  riskAck: false,
  guardianConsent: false,
  guardianName: "",
  guardianPhone: "",
  guardianEmail: "",
  name: "",
  email: "",
  phone: "",
  callTime: "",
};

const STEP_TITLES = [
  "Sport",
  "Level & goal",
  "About you",
  "Location",
  "Match fee",
  "Safety + contact",
] as const;

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

/** The exact age, 1 to 17, or null. */
const parseAgeYears = (raw: string): number | null => {
  const n = /^\d{1,2}$/.test(raw.trim()) ? Number.parseInt(raw, 10) : NaN;
  return Number.isInteger(n) && n >= 1 && n <= 17 ? n : null;
};
const datesValid = (v: QuizState) =>
  (Boolean(v.datesFrom) || v.datesFlexible) &&
  (!v.datesFrom || isIsoDay(v.datesFrom)) &&
  (!v.datesTo || (isIsoDay(v.datesTo) && (!v.datesFrom || v.datesTo >= v.datesFrom)));

type SendStatus = "idle" | "sending" | "success" | "error";

const SEND_TIMEOUT_MS = 20000;

/**
 * Email subject for every enquiry, e.g. "New ESP enquiry — Surfing". Used by the
 * form (FormSubmit's _subject) and by the "email us" mailto links, so emails
 * from either route arrive with the same subject.
 */
function enquirySubject(sportId: string): string {
  const sportName = sports.find((s) => s.id === sportId)?.name;
  return sportName ? `New ESP enquiry — ${sportName}` : "New ESP enquiry";
}

function enquiryMailto(values: QuizState): string {
  const lines = [
    values.name.trim() && `Name: ${values.name.trim()}`,
    values.phone.trim() && `Phone: ${values.phone.trim()}`,
  ].filter(Boolean);
  const body = lines.length ? `&body=${encodeURIComponent(`${lines.join("\n")}\n\n`)}` : "";
  return `mailto:${ENQUIRY_EMAIL}?subject=${encodeURIComponent(enquirySubject(values.sport))}${body}`;
}

function labelFor(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

/**
 * Every quiz answer, with human-readable labels, as sent to ESP's inbox via
 * FormSubmit (https://formsubmit.co). Keys starting with "_" are FormSubmit
 * settings rather than form answers.
 */
const NOT_APPLICABLE = "Not applicable (18 or over)";

/**
 * Shows the consent sentence unchanged, but adds a <wbr> just after the "@" of the email address, so that if the
 * address does not fit on the line it moves to the next line whole (or breaks only at the @), never mid-word.
 */
function ConsentWithBreak({ text }: { text: string }) {
  const at = text.indexOf("@");
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at + 1)}
      <wbr />
      {text.slice(at + 1)}
    </>
  );
}

function buildPayload(values: QuizState, honey: string, groupMode: boolean, detail: boolean) {
  const sport = sports.find((s) => s.id === values.sport);
  const sportName = sport ? (sport.mapLabel ?? sport.name) : values.sport;
  const pageUrl = typeof window === "undefined" ? "" : window.location.href;
  const under18 = values.ageBand === UNDER_18;
  const base = {
    _subject: (groupMode ? "[Group] " : "") + enquirySubject(values.sport),
    "Enquiry type": groupMode ? "Group" : "Individual",
    _replyto: values.email.trim(),
    _template: "table",
    _captcha: "false",
    _url: pageUrl,
    _honey: honey,
    "Full name": values.name.trim(),
    email: values.email.trim(),
    Phone: values.phone.trim(),
    "Best time to call": values.callTime
      ? labelFor(CALL_TIMES, values.callTime)
      : "No preference",
    "Age group": labelFor(AGE_BANDS, values.ageBand),
    "Parent/guardian name": under18 ? values.guardianName.trim() : NOT_APPLICABLE,
    "Parent/guardian phone": under18 ? values.guardianPhone.trim() : NOT_APPLICABLE,
    "Parent/guardian email": under18 ? values.guardianEmail.trim() : NOT_APPLICABLE,
    "Parent/guardian consent": under18
      ? values.guardianConsent
        ? "Yes — confirmed a parent or guardian consents and will travel with them"
        : "No"
      : NOT_APPLICABLE,
    Sport: sportName,
    Level: labelFor(LEVELS, values.level),
    Goal: values.goal.trim() || "—",
    ...(detail
      ? {
          Experience: labelOf(EXPERIENCE, values.experience),
          "Exact age": under18 ? (parseAgeYears(values.ageYears)?.toString() ?? "") : NOT_APPLICABLE,
          ...(groupMode ? { "Anyone in the group under 18": values.groupUnder18 === "yes" ? "Yes" : "No" } : {}),
          Postcode: values.postcode.trim() || "—",
          "Dates wanted": datesText(values.datesFrom, values.datesTo, values.datesFlexible) || "—",
          Budget: values.budget ? labelOf(BUDGETS, values.budget) : "—",
          // The text itself is NEVER put in the email. It goes to the private HQ copy only.
          "Medical requirements": values.medicalText.trim() ? MEDICAL_EMAIL_GIVEN : MEDICAL_EMAIL_NONE,
        }
      : { "Medical requirements": MEDICAL_EMAIL_NOT_ASKED }),
    "Town / city": values.location.trim(),
    "How far they will travel": labelFor(TRAVEL_OPTIONS, values.travel),
    "Match fee band": feeLabelFor(values, groupMode),
    "Group size": groupMode && values.groupSize.trim() ? values.groupSize.trim() : "",
    Payment:
      groupMode && parseGroupSize(values.groupSize) > 5
        ? "Not paid yet — quote on request for groups of more than 5"
        : paymentStatusLabel(),
    "Understands the risks": values.riskAck ? "Yes" : "No",
    "Sent from": pageUrl,
  };
  if (!groupMode) return base;
  return {
    ...base,
    "Who's booking": labelFor(CORPORATE_MATCH_FEES, values.matchFee),
    "Organisation name": values.organisation.trim(),
    "Number of days": values.days.trim(),
    "Match fee": parseGroupSize(values.groupSize) > 5 ? "Quoted on request" : "Group booking, up to 5 people: £99",
  };
}

const fieldClass =
  "w-full rounded-xl border border-[#1C1917]/15 bg-[#1C1917]/5 px-4 py-3 text-[#1C1917] placeholder:text-[#1C1917]/35 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

const chipBase =
  "rounded-full border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const chipIdle = "border-[#1C1917]/20 bg-[#1C1917]/5 text-[#1C1917] hover:border-accent/60 hover:text-accent";
const chipActive = "border-accent bg-accent text-white shadow-md shadow-accent/20";

function isStepValid(step: number, values: QuizState, groupMode: boolean, detail: boolean): boolean {
  switch (step) {
    case 1:
      return Boolean(values.sport);
    case 2:
      return Boolean(values.level) && (!detail || EXPERIENCE.some((o) => o.value === values.experience));
    case 3:
      return (
        Boolean(values.ageBand) &&
        (!detail || values.ageBand !== UNDER_18 || parseAgeYears(values.ageYears) !== null) &&
        (!detail || !groupMode || values.groupUnder18 === "yes" || values.groupUnder18 === "no") &&
        (values.ageBand !== UNDER_18 ||
          (values.guardianConsent &&
            Boolean(values.guardianName.trim()) &&
            isUkPhone(values.guardianPhone) &&
            isEmail(values.guardianEmail)))
      );
    case 4:
      return Boolean(values.location.trim() && values.travel) && (!detail || datesValid(values));
    case 5:
      if (groupMode) {
        return (
          Boolean(values.organisation.trim()) &&
          Boolean(values.days) &&
          DAY_OPTIONS.some((d) => d.value === values.days) &&
          parseGroupSize(values.groupSize) >= 1 &&
          Boolean(resolvedFeeBand(values, true))
        );
      }
      return Boolean(values.matchFee) && PRIVATE_FEE_VALUES.has(values.matchFee);
    case 6:
      return (
        values.riskAck &&
        (!detail || !values.medicalText.trim() || values.medicalConsent) &&
        Boolean(values.name.trim()) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) &&
        isUkPhone(values.phone)
      );
    default:
      return false;
  }
}

function ChipGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { value: string; label: string; tag?: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-[#1C1917]">{legend}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt.value)}
              className={`${chipBase} ${selected ? chipActive : chipIdle}`}
            >
              {opt.label}
              {opt.tag && (
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    selected ? "bg-white/25 text-white" : "bg-accent/15 text-accent"
                  }`}
                >
                  {opt.tag}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <input type="hidden" name={name} value={value} />
    </fieldset>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 text-sm text-flame">
      {children}
    </p>
  );
}

function PhoneField({
  id,
  label,
  value,
  onChange,
  showError,
  onBlur,
  autoComplete,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  showError: boolean;
  onBlur: () => void;
  autoComplete: string;
  hint?: string;
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#1C1917]">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        required
        aria-required="true"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={showError}
        aria-describedby={showError ? errorId : hint ? hintId : undefined}
        className={fieldClass}
        placeholder="e.g. 07700 900123"
      />
      {showError ? (
        <FieldError id={errorId}>{PHONE_ERROR}</FieldError>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-[#1C1917]/50">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default function ContactForm() {
  const progressId = useId();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<QuizState>(initial);
  // True only when the private database has the Stage 5D columns. Until then the form is the earlier one, and asks
  // nothing new (including the medical box), so a booking can never be lost on a missing column.
  const [detail, setDetail] = useState(false);
  useEffect(() => {
    let live = true;
    fetch("/api/enquiry-fields", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { detail?: boolean } | null) => {
        if (live && j && j.detail === true) setDetail(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // Deep links such as /?sport=skydiving#enquire (used by the Guides pages)
  // pre-select that sport in step 1.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("sport");
    if (requested && sports.some((s) => s.id === requested)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues((v) => (v.sport ? v : { ...v, sport: requested }));
    }
    // /find-a-coach?sport=surfing&fee=experience-day#enquire (Bookings page offers) pre-selects the one-person
    // match fee in step 5. "fee" takes the same values as the fee chips: experience-day or become-qualified.
    // It is ignored for group links (?type=group...).
    const params = new URLSearchParams(window.location.search);
    const fee = params.get("fee");
    if (fee && PRIVATE_FEE_VALUES.has(fee) && !GROUP_ENQUIRY_TYPES.has(params.get("type") ?? "")) {
      setValues((v) => (v.matchFee ? v : { ...v, matchFee: fee }));
    }
  }, []);
  // /?type=group#enquire (Group bookings page) preselects Group. Older
  // ?type=team, ?type=company and ?type=corporate links do the same.
  const [groupMode, setGroupMode] = useState(false);
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    if (!GROUP_ENQUIRY_TYPES.has(type ?? "")) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGroupMode(true);
    setValues((v) => {
      const cleared = PRIVATE_FEE_VALUES.has(v.matchFee) ? { ...v, matchFee: "" } : v;
      if (type === "company") return { ...cleared, matchFee: "corporate-company" };
      if (type === "team") return { ...cleared, matchFee: "corporate-teams" };
      return cleared;
    });
  }, []);
  const [status, setStatus] = useState<SendStatus>("idle");
  // True once the browser is on its way to Stripe Checkout.
  const [payRedirect, setPayRedirect] = useState(false);
  const [honey, setHoney] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  // Fields the visitor has left (blurred); errors show only after that.
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));
  const submitted = status === "success";
  const sending = status === "sending";

  const progressPct = useMemo(
    () => Math.round((step / TOTAL_STEPS) * 100),
    [step],
  );

  const canContinue = isStepValid(step, values, groupMode, detail);

  const setEnquiryMode = (nextGroup: boolean) => {
    setGroupMode(nextGroup);
    setValues((v) => {
      if (nextGroup) {
        return PRIVATE_FEE_VALUES.has(v.matchFee) ? { ...v, matchFee: "" } : v;
      }
      if (v.matchFee === "corporate-teams" || v.matchFee === "corporate-company") {
        return { ...v, matchFee: "", groupSize: "", organisation: "", days: "" };
      }
      return v;
    });
  };
  const emailInvalid =
    emailTouched &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());

  const phoneInvalid = Boolean(touched.phone) && !isUkPhone(values.phone);
  const nameMissing = Boolean(touched.name) && !values.name.trim();
  const guardianNameMissing =
    Boolean(touched.guardianName) && !values.guardianName.trim();
  const guardianPhoneInvalid =
    Boolean(touched.guardianPhone) && !isUkPhone(values.guardianPhone);
  const guardianEmailInvalid =
    Boolean(touched.guardianEmail) && !isEmail(values.guardianEmail);

  const setField = <K extends keyof QuizState>(key: K, value: QuizState[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
  };

  const goBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const goNext = () => {
    if (!canContinue) return;
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!([2, 3, 4, 5, 6] as const).every((n) => isStepValid(n, values, groupMode, detail))) {
      setEmailTouched(true);
      setTouched((t) => ({ ...t, name: true, phone: true }));
      return;
    }
    // Honeypot: real people never see or fill this field, so quietly
    // pretend it worked for bots without sending anything.
    if (honey.trim()) {
      setStatus("success");
      return;
    }

    setStatus("sending");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildPayload(values, honey, groupMode, detail)),
        signal: controller.signal,
      });
      const data: unknown = await res.json().catch(() => null);
      const success =
        typeof data === "object" && data !== null && "success" in data
          ? String((data as { success: unknown }).success) === "true"
          : false;
      const delivered = res.ok && success;
      // Private HQ Booking Inbox copy, linked to the payment by ref. Never blocks or breaks the form.
      const ref = delivered ? newRef() : "";
      if (delivered && ref) {
        try {
          const params = new URLSearchParams(window.location.search);
          const picked = sports.find((s) => s.id === values.sport);
          const under18 = values.ageBand === UNDER_18;
          void fetch("/api/enquiry-intake", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ref,
              source: params.has("fee") || (params.get("type") === "group" && params.has("sport")) ? "directory" : "enquiry_form",
              kind: !groupMode ? "individual" : values.matchFee === "corporate-company" ? "corporate" : "group",
              name: values.name.trim(),
              email: values.email.trim(),
              phone: values.phone.trim(),
              sportId: picked ? picked.id : "",
              feeKey: resolvedFeeBand(values, groupMode) || values.matchFee,
              groupSize: groupMode ? values.groupSize.trim() : "",
              organisation: groupMode ? values.organisation.trim() : "",
              booker: groupMode ? labelFor(CORPORATE_MATCH_FEES, values.matchFee) : "",
              days: groupMode ? values.days.trim() : "",
              location: values.location.trim(),
              travel: labelFor(TRAVEL_OPTIONS, values.travel),
              level: labelFor(LEVELS, values.level),
              notes: values.goal.trim(),
              dates: detail ? datesText(values.datesFrom, values.datesTo, values.datesFlexible) : "",
              detail: detail
                ? {
                    experience: values.experience,
                    goal: values.goal.trim(),
                    ageYears: under18 ? parseAgeYears(values.ageYears) : null,
                    groupHasUnder18: groupMode ? values.groupUnder18 === "yes" : null,
                    postcode: values.postcode.trim(),
                    datesFrom: values.datesFrom,
                    datesTo: values.datesTo,
                    datesFlexible: values.datesFlexible,
                    budget: values.budget,
                    callTime: values.callTime,
                    guardianConsent: under18 ? values.guardianConsent : null,
                    riskAcknowledged: values.riskAck,
                    // Sent to the private HQ copy only, and only with the tick.
                    medicalText: values.medicalConsent ? values.medicalText.trim() : "",
                    medicalConsent: values.medicalConsent && Boolean(values.medicalText.trim()),
                  }
                : undefined,
              ageBand: values.ageBand,
              guardianName: under18 ? values.guardianName.trim() : "",
              guardianPhone: under18 ? values.guardianPhone.trim() : "",
              guardianEmail: under18 ? values.guardianEmail.trim() : "",
              raw: buildPayload(values, honey, groupMode, detail),
              _honey: honey,
            }),
            keepalive: true,
          }).catch(() => {});
        } catch {
          // ignore: the enquiry email has already gone
        }
      }
      if (delivered) {
        // Instant confirmation email to the student; never blocks the success message.
        const picked = sports.find((s) => s.id === values.sport);
        const sportName = picked ? (picked.mapLabel ?? picked.name) : "";
        void fetch("/api/autoreply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: values.name, email: values.email, sport: sportName, _honey: honey }),
          keepalive: true,
        }).catch(() => {});
        // Telegram alert to Matthew; never blocks the success message.
        const under18 = values.ageBand === UNDER_18;
        void fetch("/api/enquiry-alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name,
            phone: values.phone,
            email: values.email,
            sport: sportName,
            location: values.location,
            travel: labelFor(TRAVEL_OPTIONS, values.travel),
            matchFee: feeLabelFor(values, groupMode),
            age: labelFor(AGE_BANDS, values.ageBand),
            guardianName: under18 ? values.guardianName : "",
            guardianPhone: under18 ? values.guardianPhone : "",
            guardianEmail: under18 ? values.guardianEmail : "",
            booker: groupMode ? labelFor(CORPORATE_MATCH_FEES, values.matchFee) : "",
            organisation: groupMode ? values.organisation.trim() : "",
            groupSize: groupMode ? values.groupSize.trim() : "",
            days: groupMode ? values.days.trim() : "",
            _honey: honey,
          }),
          keepalive: true,
        }).catch(() => {});
      }
      if (delivered) {
        // Send the student to Stripe Checkout; if that isn't possible, we email a payment link.
        // Groups of more than 5 are quoted on request, so we do not charge the £99 fee.
        const quoteOnly = groupMode && parseGroupSize(values.groupSize) > 5;
        const picked = sports.find((s) => s.id === values.sport);
        const redirecting = quoteOnly
          ? false
          : await startPayment(resolvedFeeBand(values, groupMode) || values.matchFee, {
              name: values.name,
              email: values.email,
              phone: values.phone,
              sport: picked ? (picked.mapLabel ?? picked.name) : "",
              ref: ref || undefined,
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

  const resetQuiz = () => {
    setPayRedirect(false);
    setStatus("idle");
    setValues(initial);
    setHoney("");
    setStep(1);
    setEmailTouched(false);
    setTouched({});
  };

  return (
    <section id="enquire" className="bg-gradient-to-b from-[#F6EFE3] to-[#EDE4D3]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            Enquire
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#1C1917] sm:text-4xl">
            Ready to train with a pro?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#1C1917]/75">
            Answer a few quick questions so we can match you with the right
            coach. Takes about a minute.
          </p>
          <p data-qualified className="mt-3 text-sm font-semibold text-[#1C1917]">
            Qualified coaches only. We check every coach&apos;s qualifications, insurance and references before we introduce you.
          </p>
          <p className="mt-3 rounded-lg border border-accent/25 bg-accent/10 px-4 py-3 text-sm text-[#1C1917]/75">
            <span className="font-semibold text-accent">Find a coach</span>{" "}
            = send an enquiry below, then get matched. Not looking
            for a coach?{" "}
            <a
              href="#find-a-club"
              className="font-semibold text-[#1C1917] underline-offset-2 hover:underline"
            >
              Browse clubs near you
            </a>{" "}
            instead.
          </p>
          <p className="mt-4 text-sm text-[#1C1917]/50">
            Prefer email?{" "}
            <a
              href={enquiryMailto(values)}
              className="text-accent underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {ENQUIRY_EMAIL}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-base leading-relaxed text-[#1C1917]/75">
            You pay the match fee up front, when you enquire.
          </p>
          <p className="text-sm leading-relaxed text-[#1C1917]/70">
            You choose the exact match fee later in this form. Individual fees are listed in How it works above. Group bookings of up to 5 use{" "}
            <Link href="/" className="font-semibold text-accent underline-offset-2 hover:underline">Bookings</Link>{" "}
            fees.
          </p>
          <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-6 shadow-xl shadow-black/30 backdrop-blur sm:p-8">
          {submitted ? (
            <div
              role="status"
              className="flex min-h-[320px] flex-col items-start justify-center gap-3"
            >
              <p className="font-display text-2xl font-bold text-accent">
                Thanks — we&apos;ll be in touch!
              </p>
              {payRedirect ? (
                <p className="text-[#1C1917]/75">
                  Your enquiry has been sent
                  {values.name.trim() ? `, ${values.name.trim()}` : ""}. Taking
                  you to secure payment for your match fee&hellip;
                </p>
              ) : (
                <p className="text-[#1C1917]/75">
                  Your enquiry has been sent
                  {values.name.trim() ? `, ${values.name.trim()}` : ""}. We&apos;ll
                  email you a secure payment link for your match fee. We start
                  finding your coach as soon as it&apos;s paid. Full refund if we
                  can&apos;t match you within 14 days.
                </p>
              )}
              <button
                type="button"
                onClick={resetQuiz}
                className="mt-2 text-sm font-semibold text-accent underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Start another enquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              aria-busy={sending}
              className="flex flex-col gap-6"
            >
              {/* Honeypot for spam bots: off-screen, out of the tab order and hidden
                  from screen readers. No visible text. Still sent as _honey. */}
              <div
                aria-hidden="true"
                style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}
              >
                <input
                  id="_honey"
                  name="_honey"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                />
              </div>
              <ChipGroup
                legend="Solo or group"
                name="enquiryMode"
                options={SOLO_GROUP_OPTIONS}
                value={groupMode ? "group" : "solo"}
                onChange={(v) => setEnquiryMode(v === "group")}
              />
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p
                    id={progressId}
                    className="text-sm font-semibold text-[#1C1917]/80"
                    aria-live="polite"
                  >
                    Step {step} of {TOTAL_STEPS}
                    <span className="ml-2 font-normal text-[#1C1917]/50">
                      · {detail && step === 4 ? "Location & dates" : STEP_TITLES[step - 1]}
                    </span>
                  </p>
                  <p className="text-xs font-medium text-[#1C1917]/40" aria-hidden>
                    {progressPct}%
                  </p>
                </div>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1C1917]/10"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={TOTAL_STEPS}
                  aria-valuenow={step}
                  aria-labelledby={progressId}
                >
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="min-h-[220px]">
                {step === 1 && (
                  <fieldset>
                    <legend className="mb-1 font-display text-xl font-bold text-[#1C1917]">
                      Which sport?
                    </legend>
                    <p className="mb-4 text-sm text-[#1C1917]/60">
                      Pick the sport you want to train in. Related activities sit under the closest sport, for example skiing under snowboarding and indoor skydiving under skydiving.
                    </p>
                    <div data-step1-refund className="mb-4 rounded-lg border border-accent/25 bg-accent/10 px-3 py-2 text-sm text-[#1C1917]/80">
                      <p className="font-semibold text-[#1C1917]">{REFUND_LINE}</p>
                      <p className="mt-1">{FEE_COVERS} Qualified coaches only.</p>
                    </div>
                    <div
                      className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                      role="radiogroup"
                      aria-label="Sport"
                    >
                      {sports.map((s) => {
                        const selected = values.sport === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setField("sport", s.id)}
                            className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                              selected
                                ? "border-accent bg-accent/15 text-accent"
                                : "border-[#1C1917]/15 bg-[#1C1917]/5 text-[#1C1917] hover:border-accent/50"
                            }`}
                          >
                            {s.mapLabel ?? s.name}
                          </button>
                        );
                      })}
                    </div>
                    <p aria-live="polite" className="mt-3 text-xs leading-snug text-[#1C1917]/70">
                      {sports.find((s) => s.id === values.sport)?.notice ?? ""}
                    </p>
                  </fieldset>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C1917]">
                        Level &amp; goal
                      </h3>
                      <p className="mt-1 text-sm text-[#1C1917]/60">
                        Where are you starting, and what do you want to achieve?
                      </p>
                    </div>
                    <ChipGroup
                      legend="Your level"
                      name="level"
                      options={LEVELS}
                      value={values.level}
                      onChange={(v) => setField("level", v)}
                    />
                    {detail && (
                      <ChipGroup
                        legend="How much have you done this before?"
                        name="experience"
                        options={EXPERIENCE}
                        value={values.experience}
                        onChange={(v) => setField("experience", v)}
                      />
                    )}
                    <div>
                      <label
                        htmlFor="goal"
                        className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                      >
                        {detail ? "What's your goal?" : "Short goal"}{" "}
                        <span className="font-normal text-[#1C1917]/45">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="goal"
                        name="goal"
                        type="text"
                        maxLength={detail ? GOAL_MAX : 120}
                        value={values.goal}
                        onChange={(e) => setField("goal", e.target.value)}
                        className={fieldClass}
                        placeholder="e.g. first reef dive, park jumps, alpine intro…"
                      />
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C1917]">
                        About you
                      </h3>
                      <p className="mt-1 text-sm text-[#1C1917]/60">
                        Helps us match an appropriate coach — not a medical form.
                      </p>
                    </div>
                    <ChipGroup
                      legend="Age band"
                      name="ageBand"
                      options={AGE_BANDS}
                      value={values.ageBand}
                      onChange={(v) => setField("ageBand", v)}
                    />
                    <p className="text-sm font-medium leading-relaxed text-[#1C1917]">
                      {UNDER_18_MUST_ENQUIRE}
                    </p>
                    {values.ageBand === UNDER_18 && (
                      <div className="space-y-3 rounded-xl border border-accent/40 bg-accent/10 p-4">
                        <p
                          id="under-18-note"
                          className="text-sm font-medium leading-relaxed text-[#1C1917]"
                        >
                          {UNDER_18_NOTE}
                        </p>
                        <div>
                          <label
                            htmlFor="guardianName"
                            className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                          >
                            Parent/guardian full name
                          </label>
                          <input
                            id="guardianName"
                            name="guardianName"
                            type="text"
                            autoComplete="off"
                            required
                            aria-required="true"
                            value={values.guardianName}
                            onChange={(e) => setField("guardianName", e.target.value)}
                            onBlur={() => touch("guardianName")}
                            aria-invalid={guardianNameMissing}
                            aria-describedby={
                              guardianNameMissing ? "guardianName-error" : undefined
                            }
                            className={fieldClass}
                            placeholder="Their full name"
                          />
                          {guardianNameMissing && (
                            <FieldError id="guardianName-error">
                              Please enter your parent or guardian&apos;s full name.
                            </FieldError>
                          )}
                        </div>
                        <PhoneField
                          id="guardianPhone"
                          label="Parent/guardian phone"
                          value={values.guardianPhone}
                          onChange={(v) => setField("guardianPhone", v)}
                          onBlur={() => touch("guardianPhone")}
                          showError={guardianPhoneInvalid}
                          autoComplete="off"
                          hint="We'll call them to confirm their consent."
                        />
                        <div>
                          <label
                            htmlFor="guardianEmail"
                            className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                          >
                            Parent/guardian email
                          </label>
                          <input
                            id="guardianEmail"
                            name="guardianEmail"
                            type="email"
                            autoComplete="off"
                            required
                            aria-required="true"
                            value={values.guardianEmail}
                            onChange={(e) => setField("guardianEmail", e.target.value)}
                            onBlur={() => touch("guardianEmail")}
                            aria-invalid={guardianEmailInvalid}
                            aria-describedby={
                              guardianEmailInvalid ? "guardianEmail-error" : undefined
                            }
                            className={fieldClass}
                            placeholder="their@example.com"
                          />
                          {guardianEmailInvalid && (
                            <FieldError id="guardianEmail-error">
                              Enter a valid email address.
                            </FieldError>
                          )}
                        </div>
                        <label className="flex cursor-pointer items-start gap-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
                          <input
                            type="checkbox"
                            name="guardianConsent"
                            required
                            aria-describedby="under-18-note"
                            checked={values.guardianConsent}
                            onChange={(e) =>
                              setField("guardianConsent", e.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#1C1917]/30 bg-[#1C1917]/5 text-accent accent-accent focus:ring-2 focus:ring-accent/40"
                          />
                          <span className="text-sm font-medium text-[#1C1917]">
                            My parent or guardian consents to this enquiry and
                            will travel with me to the club{" "}
                            <span className="font-normal text-[#1C1917]/60">
                              (required for under 18s)
                            </span>
                          </span>
                        </label>
                      </div>
                    )}
                    {detail && values.ageBand === UNDER_18 && (
                      <div>
                        <label htmlFor="ageYears" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                          How old is the student?
                        </label>
                        <input
                          id="ageYears"
                          name="ageYears"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={2}
                          autoComplete="off"
                          value={values.ageYears}
                          onChange={(e) => setField("ageYears", e.target.value.replace(/\D/g, "").slice(0, 2))}
                          onBlur={() => touch("ageYears")}
                          aria-invalid={Boolean(touched.ageYears) && parseAgeYears(values.ageYears) === null}
                          className={`${fieldClass} max-w-[8rem]`}
                          placeholder="Age in years"
                        />
                        {Boolean(touched.ageYears) && parseAgeYears(values.ageYears) === null && (
                          <FieldError id="ageYears-error">Please enter an age from 1 to 17.</FieldError>
                        )}
                      </div>
                    )}
                    {detail && groupMode && (
                      <ChipGroup
                        legend="Is anyone in your group under 18?"
                        name="groupUnder18"
                        options={YES_NO}
                        value={values.groupUnder18}
                        onChange={(v) => setField("groupUnder18", v)}
                      />
                    )}
                    {!detail && (
                      <p className="text-sm leading-relaxed text-[#1C1917]/70">{MEDICAL_EMAIL_FALLBACK_NOTE}</p>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C1917]">
                        {detail ? "Location & dates" : "Location"}
                      </h3>
                      <p className="mt-1 text-sm text-[#1C1917]/60">
                        {detail ? "Where are you based, and when would you like to train?" : "Where are you based?"}
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="location"
                        className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                      >
                        Town / city
                      </label>
                      <input
                        id="location"
                        name="location"
                        type="text"
                        autoComplete="address-level2"
                        value={values.location}
                        onChange={(e) => setField("location", e.target.value)}
                        className={fieldClass}
                        placeholder="e.g. Brighton, Manchester, Snowdonia…"
                      />
                    </div>
                    {detail && (
                      <div>
                        <label htmlFor="postcode" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                          Postcode <span className="font-normal text-[#1C1917]/45">(optional)</span>
                        </label>
                        <input
                          id="postcode"
                          name="postcode"
                          type="text"
                          autoComplete="postal-code"
                          maxLength={10}
                          value={values.postcode}
                          onChange={(e) => setField("postcode", e.target.value.toUpperCase())}
                          className={`${fieldClass} max-w-[10rem]`}
                          placeholder="e.g. BN1 1AA"
                        />
                      </div>
                    )}
                    <ChipGroup
                      legend="How far would you travel?"
                      name="travel"
                      options={TRAVEL_OPTIONS}
                      value={values.travel}
                      onChange={(v) => setField("travel", v)}
                    />
                    {detail && (
                      <fieldset className="space-y-3">
                        <legend className="text-sm font-medium text-[#1C1917]">When would you like to train?</legend>
                        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                          <div>
                            <label htmlFor="datesFrom" className="mb-1 block text-xs font-medium text-[#1C1917]/70">
                              From
                            </label>
                            <input
                              id="datesFrom"
                              name="datesFrom"
                              type="date"
                              value={values.datesFrom}
                              onChange={(e) => setField("datesFrom", e.target.value)}
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label htmlFor="datesTo" className="mb-1 block text-xs font-medium text-[#1C1917]/70">
                              To <span className="font-normal text-[#1C1917]/45">(optional)</span>
                            </label>
                            <input
                              id="datesTo"
                              name="datesTo"
                              type="date"
                              min={values.datesFrom || undefined}
                              value={values.datesTo}
                              onChange={(e) => setField("datesTo", e.target.value)}
                              className={fieldClass}
                            />
                          </div>
                        </div>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#1C1917]/15 bg-[#1C1917]/[0.03] p-3 text-sm font-medium text-[#1C1917]">
                          <input
                            type="checkbox"
                            name="datesFlexible"
                            checked={values.datesFlexible}
                            onChange={(e) => setField("datesFlexible", e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                          />
                          <span>Flexible. Any dates could work</span>
                        </label>
                        {values.datesTo && values.datesFrom && values.datesTo < values.datesFrom && (
                          <FieldError id="dates-error">The end date can&apos;t be before the start date.</FieldError>
                        )}
                      </fieldset>
                    )}
                    {detail && (
                      <ChipGroup
                        legend="Roughly what would you like to spend on the coach or club's own charge? (optional)"
                        name="budget"
                        options={BUDGETS}
                        value={values.budget}
                        onChange={(v) => setField("budget", v)}
                      />
                    )}
                    <p className="text-xs leading-relaxed text-[#1C1917]/55">
                      Most of these sports aren&apos;t taught locally, so we look
                      across the UK and use what we know about clubs and coaches to
                      find the best training, not just the nearest. Nearer is a
                      preference, not a limit: a short distance means fewer coaches
                      and a slower match.
                    </p>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C1917]">
                        Match fee
                      </h3>
                      <p className="mt-1 text-sm text-[#1C1917]/60">
                        What are you looking for? This is the ESP match fee, paid
                        up front when you enquire. It isn&apos;t the training fee.
                      </p>
                    </div>
                    {!groupMode && (
                      <>
                        <ChipGroup
                          legend="What are you looking for?"
                          name="matchFee"
                          options={PRIVATE_MATCH_FEES}
                          value={values.matchFee}
                          onChange={(v) => setField("matchFee", v)}
                        />
                        <p className="text-sm leading-relaxed text-[#1C1917]/70">
                          For a group of up to 5, or a company or team booking, choose Group above. The fee is £99 for a group booking of up to 5 people. Weekend bookings, longer packages and groups of more than 5 are quoted on request. See{" "}
                          <Link href="/" className="font-semibold text-accent underline-offset-2 hover:underline">Bookings</Link>.
                        </p>
                      </>
                    )}
                    {groupMode && (
                      <>
                        <ChipGroup
                          legend="Team or company"
                          name="matchFee"
                          options={CORPORATE_MATCH_FEES}
                          value={values.matchFee}
                          onChange={(v) => setField("matchFee", v)}
                        />
                        <div>
                          <label htmlFor="organisation" className="mb-1 block text-sm font-semibold text-[#1C1917]">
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
                          />
                        </div>
                        <div>
                          <label htmlFor="groupSize" className="mb-1 block text-sm font-semibold text-[#1C1917]">
                            Group size
                          </label>
                          <input
                            id="groupSize"
                            name="groupSize"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={50}
                            value={values.groupSize}
                            onChange={(e) => setField("groupSize", e.target.value)}
                            className={fieldClass}
                          />
                        </div>
                        <ChipGroup
                          legend="Number of days"
                          name="days"
                          options={DAY_OPTIONS}
                          value={values.days}
                          onChange={(v) => setField("days", v)}
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#1C1917]">
                            {parseGroupSize(values.groupSize) > 5
                              ? "Quoted on request"
                              : "Group booking, up to 5 people: £99"}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-[#1C1917]/70">
                            You pay the match fee up front, when you enquire. Full refund if we can&apos;t match you within 14 days.
                          </p>
                        </div>
                        <p className="text-sm leading-relaxed text-[#1C1917]/70">
                          Weekend bookings, longer packages and groups of more than 5 are quoted on request. See{" "}
                          <Link href="/" className="font-semibold text-accent underline-offset-2 hover:underline">Bookings</Link>.
                        </p>
                      </>
                    )}
                    <p className="text-xs leading-relaxed text-[#1C1917]/55">
                      The coach or club bills you separately for the training.
                    </p>
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1C1917]">
                        Safety + contact
                      </h3>
                      <p className="mt-1 text-sm text-[#1C1917]/60">
                        Almost done — confirm you understand the risks, then leave
                        your details so we can call you about your match.
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#1C1917]/10 bg-[#1C1917]/5 p-4 text-sm leading-relaxed text-[#1C1917]/75">
                      <p>
                        Extreme sports carry inherent risk of injury. Training with
                        a professional coach does not remove that risk, but it
                        helps you learn safer technique, use proper gear, and
                        progress at a pace that fits your level.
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
                      <span className="text-sm font-medium text-[#1C1917]">
                        I understand the risks and want a professional coach
                      </span>
                    </label>

                    <div>
                      <label
                        htmlFor="name"
                        className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                      >
                        Full name
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-required="true"
                        value={values.name}
                        onChange={(e) => setField("name", e.target.value)}
                        onBlur={() => touch("name")}
                        aria-invalid={nameMissing}
                        aria-describedby={nameMissing ? "name-error" : undefined}
                        className={fieldClass}
                        placeholder="Your full name"
                      />
                      {nameMissing && (
                        <FieldError id="name-error">Please enter your full name.</FieldError>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                      >
                        Email address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-required="true"
                        value={values.email}
                        onChange={(e) => setField("email", e.target.value)}
                        onBlur={() => setEmailTouched(true)}
                        aria-invalid={emailInvalid}
                        aria-describedby={
                          emailInvalid ? "email-error" : "fee-note"
                        }
                        className={fieldClass}
                        placeholder="you@example.com"
                      />
                      {emailInvalid && (
                        <p id="email-error" className="mt-1.5 text-sm text-flame">
                          Enter a valid email address.
                        </p>
                      )}
                    </div>

                    <PhoneField
                      id="phone"
                      label="Contact phone number"
                      value={values.phone}
                      onChange={(v) => setField("phone", v)}
                      onBlur={() => touch("phone")}
                      showError={phoneInvalid}
                      autoComplete="tel"
                      hint="We'll call you to talk through your enquiry and match."
                    />

                    <div>
                      <label
                        htmlFor="callTime"
                        className="mb-1.5 block text-sm font-medium text-[#1C1917]"
                      >
                        Best time to call{" "}
                        <span className="font-normal text-[#1C1917]/45">(optional)</span>
                      </label>
                      <select
                        id="callTime"
                        name="callTime"
                        value={values.callTime}
                        onChange={(e) => setField("callTime", e.target.value)}
                        className={`${fieldClass} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10`}
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%23ffffff99'%3E%3Cpath d='M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z'/%3E%3C/svg%3E\")",
                        }}
                      >
                        <option value="" className="bg-[#F6EFE3] text-[#1C1917]">
                          No preference
                        </option>
                        {CALL_TIMES.map((t) => (
                          <option key={t.value} value={t.value} className="bg-[#F6EFE3] text-[#1C1917]">
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <PaymentStep feeLabel={feeLabelFor(values, groupMode)} />

                    <div id="fee-note" className="space-y-2 text-sm text-[#1C1917]/55">
                      <p>All our coaches are UK-based.</p>
                      <p>{UNDER_18_NOTE}</p>
                    </div>

                    {detail && (
                      <details
                        data-medical
                        className="min-w-0 rounded-xl border border-[#1C1917]/15 bg-[#1C1917]/[0.03] p-4 open:bg-[#1C1917]/[0.05]"
                      >
                        <summary className="cursor-pointer text-sm font-semibold text-[#1C1917]">
                          {MEDICAL_LABEL} <span className="font-normal text-[#1C1917]/45">(optional)</span>
                        </summary>
                        <div className="mt-3 space-y-3">
                          <label htmlFor="medicalText" className="block text-sm leading-relaxed text-[#1C1917]/75">
                            {MEDICAL_HELPER}
                          </label>
                          <textarea
                            id="medicalText"
                            name="medicalText"
                            rows={4}
                            maxLength={MEDICAL_MAX}
                            value={values.medicalText}
                            onChange={(e) => setField("medicalText", e.target.value)}
                            className={`${fieldClass} resize-y`}
                            aria-describedby="medical-notes"
                          />
                          <div id="medical-notes" className="space-y-1 text-xs leading-relaxed text-[#1C1917]/60 [overflow-wrap:anywhere]">
                            <p>{MEDICAL_FORMS_NOTE}</p>
                            {groupMode && <p>{MEDICAL_GROUP_NOTE}</p>}
                            <p>{MEDICAL_PRIVATE_NOTE}</p>
                          </div>
                          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#1C1917]/15 p-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
                            <input
                              type="checkbox"
                              name="medicalConsent"
                              checked={values.medicalConsent}
                              onChange={(e) => setField("medicalConsent", e.target.checked)}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                            />
                            <span className="min-w-0 text-sm text-[#1C1917] [overflow-wrap:normal] [word-break:normal]">
                              <ConsentWithBreak text={values.ageBand === UNDER_18 ? MEDICAL_CONSENT_UNDER18 : MEDICAL_CONSENT} />
                            </span>
                          </label>
                          {values.medicalText.trim() && !values.medicalConsent && (
                            <FieldError id="medical-consent-error">
                              Please tick the box so we can pass this on, or clear the Medical requirements box.
                            </FieldError>
                          )}
                        </div>
                      </details>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#1C1917]/10 pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center justify-center rounded-full border border-[#1C1917]/25 bg-[#1C1917]/5 px-6 py-3 text-sm font-bold uppercase tracking-wide text-[#1C1917] transition hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Back
                  </button>
                ) : (
                  <span className="hidden sm:block sm:w-[88px]" aria-hidden />
                )}

                <div className="ml-auto">
                  {step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={!canContinue}
                      className="inline-flex items-center justify-center rounded-full bg-accent px-7 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!canContinue || sending}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent"
                    >
                      {sending && (
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                          aria-hidden
                        />
                      )}
                      {sending ? "Sending…" : "Send enquiry"}
                    </button>
                  )}
                </div>
              </div>

              {step === TOTAL_STEPS && (
                <div className="-mt-2 space-y-3">
                  {sending && (
                    <p role="status" className="text-sm text-[#1C1917]/70">
                      Sending your enquiry…
                    </p>
                  )}
                  {status === "error" && (
                    <div
                      role="alert"
                      className="rounded-xl border border-flame/50 bg-flame/10 px-4 py-3 text-sm leading-relaxed text-flame"
                    >
                      <p className="font-semibold text-flame">
                        Sorry, your enquiry didn&apos;t send.
                      </p>
                      <p className="mt-1 text-flame">
                        Please try again, or email us directly at{" "}
                        <a
                          href={enquiryMailto(values)}
                          className="font-semibold text-accent underline underline-offset-2"
                        >
                          {ENQUIRY_EMAIL}
                        </a>
                        .
                      </p>
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-[#1C1917]/50">
                    We&apos;ll only use your details to reply to your enquiry.
                    See our{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-accent underline-offset-2 hover:underline"
                    >
                      privacy notice
                    </Link>
                    .
                  </p>
                </div>
              )}
            </form>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
