import type { PaymentStatus } from "@/lib/hq/bookings";
import type { MatchForm, MatchStatus, Reply } from "@/lib/hq/organiser";

/**
 * Card 1, Stage 5A: the "still to fulfil" checklist for a match. Worked out from what is already saved.
 * Nothing here reads or writes the database, and nothing is sent.
 */
export type ChecklistInput = {
  status: MatchStatus;
  paymentStatus: PaymentStatus;
  sportId: string;
  form: Pick<
    MatchForm,
    "level" | "dates" | "location" | "customerName" | "customerEmail" | "customerPhone" | "under18" | "guardianName" | "guardianEmail" | "guardianPhone" | "groupSize"
  >;
  shortlisted: number;
  /** The chosen club or coach, with their reply on this match's shortlist. Null if none is chosen. */
  chosen: null | {
    reply: Reply | null;
    groupCapacity: number | null;
    insurance: { label: string; tone: "ok" | "warn" | "bad" | "none" };
  };
  introMade: boolean;
  /** Stage 5C: names of the sport, level or age rows that are Not met and not overridden. */
  pairBlocked?: string[];
};

export type ChecklistItem = { id: string; label: string; done: boolean; detail?: string; href?: string };

const PAY_DETAIL: Record<PaymentStatus, string> = {
  paid: "",
  pending: "Waiting for the card payment.",
  awaiting_link: "Send the secure payment link.",
  quoted: "A quote is needed (group of more than 5).",
  refunded: "This booking was refunded.",
};

export function buildChecklist(i: ChecklistInput): ChecklistItem[] {
  const f = i.form;
  const hasContact = Boolean(f.customerName.trim() && (f.customerEmail.trim() || f.customerPhone.trim()));
  const hasGuardian = !f.under18 || Boolean(f.guardianName.trim() && (f.guardianEmail.trim() || f.guardianPhone.trim()));
  const size = Number.parseInt(f.groupSize, 10);
  const grouped = Number.isFinite(size) && size > 1;
  const missingSL = [!i.sportId && "sport", !f.level.trim() && "level"].filter(Boolean).join(" and ");
  const items: ChecklistItem[] = [
    {
      id: "payment",
      label: "Payment confirmed",
      done: i.paymentStatus === "paid",
      detail: i.paymentStatus === "paid" ? "Paid" : PAY_DETAIL[i.paymentStatus],
    },
    { id: "sport-level", label: "Sport and level known", done: !missingSL, detail: missingSL ? `Add the ${missingSL} in the match form.` : undefined, href: "#form" },
    {
      id: "dates",
      label: "Dates known",
      done: Boolean(f.dates.trim()),
      detail: f.dates.trim() ? undefined : "Not collected on the enquiry form yet. Ask the student and add them in the match form.",
      href: "#form",
    },
    { id: "location", label: "Location known", done: Boolean(f.location.trim()), detail: f.location.trim() ? undefined : "Add the town or area in the match form.", href: "#form" },
    {
      id: "contact",
      label: f.under18 ? "Student and guardian contact details complete" : "Contact details complete",
      done: hasContact && hasGuardian,
      detail: !hasContact ? "A name and an email or phone number are needed." : !hasGuardian ? "The guardian's name and an email or phone number are needed." : undefined,
      href: "#form",
    },
    {
      id: "shortlisted",
      label: "Club or coach shortlisted",
      done: i.shortlisted > 0 || Boolean(i.chosen),
      detail: i.shortlisted > 0 || i.chosen ? undefined : "Find one in step 1 and add them to the shortlist.",
      href: "#find",
    },
    {
      id: "chosen",
      label: "Club or coach chosen",
      done: Boolean(i.chosen),
      detail: i.chosen ? undefined : "Choose one from the shortlist.",
      href: "#shortlist",
    },
    {
      id: "replied",
      label: "Club or coach said yes",
      done: i.chosen?.reply === "yes",
      detail: !i.chosen ? "Choose a club or coach first." : i.chosen.reply === "yes" ? undefined : "Their reply is not Said yes yet. Update it on the shortlist.",
      href: "#shortlist",
    },
    {
      id: "insurance",
      label: "Club or coach insurance confirmed",
      done: i.chosen ? i.chosen.insurance.tone === "ok" || i.chosen.insurance.tone === "warn" : false,
      detail: !i.chosen ? "Choose a club or coach first." : i.chosen.insurance.tone === "warn" ? i.chosen.insurance.label : i.chosen.insurance.tone === "ok" ? undefined : `${i.chosen.insurance.label}. Update it on their CV.`,
      href: "#coach",
    },
  ];
  if (grouped) {
    const cap = i.chosen?.groupCapacity ?? null;
    items.push({
      id: "capacity",
      label: "Group fits the club or coach",
      done: cap != null && cap >= size,
      detail: !i.chosen ? "Choose a club or coach first." : cap == null ? "Their group size is not recorded on their CV." : cap < size ? `They take up to ${cap}, and the group is ${size}.` : undefined,
      href: "#coach",
    });
  }
  if (i.pairBlocked !== undefined && i.chosen) {
    items.push({
      id: "pair",
      label: "Sport, level and age agree",
      done: i.pairBlocked.length === 0,
      detail: i.pairBlocked.length ? `Not met: ${i.pairBlocked.join(", ")}. See the matching window below.` : undefined,
      href: "#pair",
    });
  }
  items.push(
    { id: "emails", label: "Introduction emails made", done: i.introMade, detail: i.introMade ? undefined : "Make them in step 3. Nothing is sent from HQ.", href: "#form" },
    { id: "matched", label: "Marked as matched", done: i.status === "matched" || i.status === "complete", detail: i.status === "draft" ? "Press Mark as matched in the status step." : undefined, href: "#status" },
    { id: "complete", label: "Marked complete", done: i.status === "complete", detail: i.status === "complete" ? undefined : "Do this once the session is booked.", href: "#status" },
  );
  return items;
}
