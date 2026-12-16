/**
 * Card 1, Section 3: introduction email templates. PLAIN TEXT ONLY. HQ never sends anything:
 * Matthew copies the text into his own email and presses Send himself.
 *
 * Wording rules (Matthew approves any change):
 * - British English, short and direct. No made-up prices, qualifications or claims.
 * - The only fee mentioned is the ESP match fee exactly as recorded on the booking, and only once it is Paid.
 * - The ESP fee never shares a sentence with a club price. Club prices are never put in a template.
 * - The coach or club bills the training; ESP does not take the booking.
 * - Nothing tells the student to check the coach themselves. No supplier names. No private notes.
 * - Under 18: written to the parent or guardian, who must consent and travel with the student.
 */
import { withoutHealthLines } from "@/lib/hq/healthText";

export type TemplateInput = {
  sport: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  under18: boolean;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  groupSize: string;
  organisation: string;
  dates: string;
  location: string;
  level: string;
  specialRequirements: string;
  /** Stage 5D: the student's own Medical requirements text, ONLY when they ticked consent to share it with the club. Club email only. */
  medicalRequirements?: string;
  paid: boolean;
  feePence: number | null;
  club: {
    kind: "club" | "coach";
    name: string;
    contactPerson: string;
    town: string;
    email: string;
    phone: string;
    website: string;
  };
};

export type EmailTemplate = { to: string; subject: string; body: string };
export type Templates = { customer: EmailTemplate; club: EmailTemplate; missing: string[] };

/** "Scuba Diving" -> "scuba diving"; keeps BMX and BASE in capitals. For use mid-sentence. */
export const sportWord = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => (/^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase()))
    .join(" ");

const first = (name: string) => name.trim().split(/\s+/)[0] ?? "";
const gap = (label: string) => `[add ${label}]`;
const money = (p: number) => `£${(p / 100).toFixed(p % 100 ? 2 : 0)}`;
const lines = (...xs: (string | false | null | undefined)[]) => xs.filter((x): x is string => typeof x === "string").join("\n");

const SIGN_OFF = "Thanks,\nMatthew\nExtreme Sports Promotions\nextremesportspromotions.com";

export function buildTemplates(t: TemplateInput): Templates {
  const missing: string[] = [];
  const need = (v: string, label: string) => {
    const s = v.trim();
    if (s) return s;
    if (!missing.includes(label)) missing.push(label);
    return gap(label);
  };

  const sport = need(t.sport, "sport");
  const club = need(t.club.name, "club or coach name");
  const clubWhere = t.club.town.trim() ? `${club} in ${t.club.town.trim()}` : club;
  if (!t.club.email.trim() && !t.club.phone.trim()) missing.push("the club or coach's email or phone");

  const student = t.customerName.trim();
  const studentFirst = first(student);
  const group = Number.parseInt(t.groupSize, 10);
  const groupLine = Number.isFinite(group) && group > 1 ? group : null;
  const dates = t.dates.trim();

  // ---------- To the customer (or, under 18, their parent or guardian) ----------
  const custTo = t.under18 ? t.guardianEmail.trim() : t.customerEmail.trim();
  if (!custTo) missing.push(t.under18 ? "the guardian's email" : "the customer's email");
  const hello = t.under18 ? need(first(t.guardianName), "guardian's name") : need(studentFirst, "customer's name");
  const who = t.under18 ? need(studentFirst, "student's name") : "";

  const customerBody = lines(
    `Hi ${hello},`,
    "",
    t.under18
      ? `Thanks for your ${sport} enquiry for ${who}. We've found you a club that meets your requirements. I've matched ${who} with ${clubWhere}.`
      : `Thanks for your ${sport} enquiry. We've found you a club that meets your requirements. I've matched you with ${clubWhere}.`,
    "",
    "Their details:",
    t.club.contactPerson.trim() && `Contact: ${t.club.contactPerson.trim()}`,
    t.club.email.trim() && `Email: ${t.club.email.trim()}`,
    t.club.phone.trim() && `Phone: ${t.club.phone.trim()}`,
    t.club.website.trim() && `Website: ${t.club.website.trim()}`,
    !t.club.email.trim() && !t.club.phone.trim() && gap("their email or phone"),
    "",
    `Please contact them to arrange the dates and times.${dates ? ` You asked for: ${dates}.` : ""}`,
    groupLine ? `Your booking is for a group of ${groupLine}.` : false,
    t.under18 ? `As ${who} is under 18, you'll need to give your consent and travel with them.` : false,
    "",
    t.paid
      ? t.feePence != null
        ? `Your ESP match fee of ${money(t.feePence)} covers this introduction only.`
        : "Your ESP match fee covers this introduction only."
      : false,
    `${club} will bill you for the training directly. ESP doesn't take the booking.`,
    "",
    "Any questions, just reply to this email.",
    "",
    SIGN_OFF,
  );

  // ---------- To the club or coach ----------
  const clubTo = t.club.email.trim();
  const clubHello = first(t.club.contactPerson) || club;
  const contactEmail = t.under18 ? t.guardianEmail.trim() : t.customerEmail.trim();
  const contactPhone = t.under18 ? t.guardianPhone.trim() : t.customerPhone.trim();
  const clubBody = lines(
    `Hi ${clubHello},`,
    "",
    `I've matched a new ${sport} enquiry with you. Here are their details:`,
    "",
    t.under18
      ? `Student: ${need(student, "student's name")} (under 18)`
      : `Name: ${need(student, "customer's name")}`,
    t.under18 && `Parent or guardian: ${need(t.guardianName, "guardian's name")}`,
    contactEmail && `Email: ${contactEmail}`,
    contactPhone && `Phone: ${contactPhone}`,
    groupLine ? `Group size: ${groupLine}${t.organisation.trim() ? ` (${t.organisation.trim()})` : ""}` : false,
    t.level.trim() && `Level: ${t.level.trim()}`,
    dates && `Dates: ${dates}`,
    t.location.trim() && `Area: ${t.location.trim()}`,
    withoutHealthLines(t.specialRequirements) && `Special requirements: ${withoutHealthLines(t.specialRequirements)}`,
    (t.medicalRequirements ?? "").trim() && `Medical requirements (shared with their agreement): ${(t.medicalRequirements ?? "").trim()}`,
    "",
    t.under18 ? "They're under 18. Their parent or guardian must give consent and travel with them." : false,
    "I've sent them your details, so they should be in touch soon to arrange the session.",
    "Please bill them directly for the training. ESP doesn't take the booking.",
    "Please reply to let me know once it's booked.",
    "",
    SIGN_OFF,
  ).replace(/\n{3,}/g, "\n\n");

  return {
    customer: { to: custTo, subject: `Your ${sport} introduction: ${club}`, body: customerBody.replace(/\n{3,}/g, "\n\n") },
    club: { to: clubTo, subject: `New ${sport} enquiry from Extreme Sports Promotions`, body: clubBody },
    missing,
  };
}
