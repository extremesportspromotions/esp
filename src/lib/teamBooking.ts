/**
 * Team and company enquiry: fields, fee line, and the payload sent to
 * FormSubmit, the Telegram alert, and (when Stripe is live) checkout.
 */
import { sports } from "@/data/sports";
import {
  type CorporateBand,
  CORPORATE_TEAMS_PENCE,
  corporateFeeKey,
  corporateFeePence,
  corporateFeeSumLine,
  groupsForPeople,
  MATCH_FEE_PRICES,
  MAX_CORPORATE_GROUPS,
  parseCorporateDays,
} from "@/lib/matchFees";
import { paymentStatusLabel } from "@/lib/payment";

export const TEAM_ENQUIRY_TYPES = new Set(["corporate", "team", "company"]);

export const BOOKER_OPTIONS = [
  { value: "team", label: "Team or club" },
  { value: "company", label: "Company" },
] as const;

export type Booker = (typeof BOOKER_OPTIONS)[number]["value"];

export const TEAM_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "mixed", label: "Mixed" },
  { value: "advanced", label: "Advanced" },
] as const;

export const TEAM_DAYS = [1, 2, 3, 4, 5] as const;

export const TEAM_NOTES_HINT = "Invoice needed, access needs, or anything we should know";

export type TeamBookingState = {
  booker: Booker | "";
  organisation: string;
  groupSize: string;
  sports: string[];
  days: string;
  dates: string;
  area: string;
  level: string;
  notes: string;
  name: string;
  email: string;
  phone: string;
  riskAck: boolean;
};

export const initialTeamBooking: TeamBookingState = {
  booker: "",
  organisation: "",
  groupSize: "",
  sports: [],
  days: "",
  dates: "",
  area: "",
  level: "",
  notes: "",
  name: "",
  email: "",
  phone: "",
  riskAck: false,
};

export function isTeamEnquiryType(type: string | null): boolean {
  return Boolean(type && TEAM_ENQUIRY_TYPES.has(type));
}

export function bookerFromEnquiryType(type: string | null): Booker | "" {
  if (type === "company") return "company";
  if (type === "team") return "team";
  return "";
}

export function bookerToBand(booker: Booker | ""): CorporateBand | "" {
  if (booker === "company") return "corporate-company";
  if (booker === "team") return "corporate-teams";
  return "";
}

export function parseGroupSize(value: string): number {
  const n = Number(value.trim());
  if (!Number.isInteger(n) || n < 1) return 0;
  return n;
}

export function sportNamesFromIds(ids: string[]): string[] {
  const names: string[] = [];
  for (const id of ids) {
    const sport = sports.find((s) => s.id === id);
    if (sport) names.push(sport.mapLabel ?? sport.name);
  }
  return names;
}

export function teamFeeBandKey(values: TeamBookingState): string {
  const band = bookerToBand(values.booker);
  const groups = groupsForPeople(parseGroupSize(values.groupSize));
  if (!band || groups < 1 || groups > MAX_CORPORATE_GROUPS) return "";
  return corporateFeeKey(band, groups);
}

export function teamFeeLabel(values: TeamBookingState): string {
  const sum = corporateFeeSumLine(parseGroupSize(values.groupSize), parseCorporateDays(values.days));
  const band = MATCH_FEE_PRICES[teamFeeBandKey(values)];
  if (!sum) return band?.name ?? "";
  const who = values.booker === "company" ? "Company booking" : values.booker === "team" ? "Team or club booking" : "Team / company booking";
  return `${who}: ${sum}`;
}

export function teamFeePence(values: TeamBookingState): number {
  return corporateFeePence(parseGroupSize(values.groupSize), parseCorporateDays(values.days));
}


function normaliseUkPhone(raw: string): string | null {
  let n = raw.replace(/[\s\-()]/g, "");
  if (n.startsWith("+440")) n = `0${n.slice(4)}`;
  else if (n.startsWith("+44")) n = `0${n.slice(3)}`;
  return /^(?:07\d{9}|0[12]\d{8,9}|03\d{9})$/.test(n) ? n : null;
}

export function isUkPhone(raw: string): boolean {
  return normaliseUkPhone(raw) !== null;
}

export function isTeamBookingComplete(values: TeamBookingState): boolean {
  const people = parseGroupSize(values.groupSize);
  const days = parseCorporateDays(values.days);
  const groups = groupsForPeople(people);
  return (
    Boolean(values.booker) &&
    Boolean(values.organisation.trim()) &&
    people >= 1 &&
    groups >= 1 &&
    groups <= MAX_CORPORATE_GROUPS &&
    values.sports.length > 0 &&
    values.sports.every((id) => sports.some((s) => s.id === id)) &&
    days >= 1 &&
    Boolean(values.dates.trim()) &&
    Boolean(values.area.trim()) &&
    Boolean(values.level) &&
    TEAM_LEVELS.some((l) => l.value === values.level) &&
    values.riskAck &&
    Boolean(values.name.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) &&
    isUkPhone(values.phone)
  );
}

function bookerLabel(booker: Booker | ""): string {
  return BOOKER_OPTIONS.find((o) => o.value === booker)?.label ?? booker;
}

function levelLabel(level: string): string {
  return TEAM_LEVELS.find((o) => o.value === level)?.label ?? level;
}

/**
 * Every team/company answer, with human-readable labels, as sent to ESP's
 * inbox via FormSubmit. Keys starting with "_" are FormSubmit settings.
 */
export function buildTeamPayload(values: TeamBookingState, honey: string, pageUrl = ""): Record<string, string> {
  const names = sportNamesFromIds(values.sports);
  const sportList = names.join(", ");
  const people = parseGroupSize(values.groupSize);
  const days = parseCorporateDays(values.days);
  const groups = groupsForPeople(people);
  const sum = corporateFeeSumLine(people, days);
  const subjectSports = sportList || "team booking";
  return {
    _subject: `[Team / company] New ESP enquiry — ${subjectSports}`,
    "Enquiry type": "Team / company",
    "Who's booking": bookerLabel(values.booker),
    "Organisation name": values.organisation.trim(),
    "Group size": people ? String(people) : values.groupSize.trim(),
    "Number of groups": groups ? String(groups) : "",
    "Sports": sportList,
    "Number of days": days ? String(days) : values.days.trim(),
    "Preferred dates": values.dates.trim(),
    "Area of the UK": values.area.trim(),
    "Experience level": levelLabel(values.level),
    "Anything else": values.notes.trim() || "—",
    "Match fee": sum,
    "Match fee band": teamFeeLabel(values),
    "Full name": values.name.trim(),
    email: values.email.trim(),
    Phone: values.phone.trim(),
    Payment: paymentStatusLabel(),
    "Understands the risks": values.riskAck ? "Yes" : "No",
    "Rate": `£${CORPORATE_TEAMS_PENCE / 100} per group of up to 5, per day`,
    _replyto: values.email.trim(),
    _template: "table",
    _captcha: "false",
    _url: pageUrl,
    _honey: honey,
    "Sent from": pageUrl,
  };
}

/** Body posted to /api/enquiry-alert after a team enquiry is delivered. */
export function teamAlertBody(values: TeamBookingState, honey: string): Record<string, string> {
  const names = sportNamesFromIds(values.sports);
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    sport: names[0] ?? "",
    sports: names.join(", "),
    location: values.area.trim(),
    matchFee: teamFeeLabel(values),
    organisation: values.organisation.trim(),
    booker: bookerLabel(values.booker),
    groupSize: values.groupSize.trim(),
    days: values.days.trim(),
    dates: values.dates.trim(),
    level: levelLabel(values.level),
    notes: values.notes.trim(),
    _honey: honey,
  };
}
