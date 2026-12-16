import { BUDGETS, CALL_TIME_LABEL, EXPERIENCE, dayWords, labelOf } from "@/lib/enquiryDetail";
import { answeredBookingDetail, consentedMedical, type BookingRow } from "@/lib/hq/bookings";

/** Stage 5D: the extra enquiry answers as plain label and value pairs for HQ. Pure. An empty value means "not given". */
export type DetailRow = { k: string; v: string };

const isoOf = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : "");

export function detailRowsFor(b: BookingRow): DetailRow[] {
  if (!answeredBookingDetail(b)) return [];
  const rows: DetailRow[] = [
    { k: "Experience", v: labelOf(EXPERIENCE, b.experience) },
  ];
  if (b.under_18) rows.push({ k: "Exact age", v: b.age_years != null ? `${b.age_years}` : "" });
  if (b.kind !== "individual") rows.push({ k: "Anyone under 18 in the group", v: b.group_has_under18 == null ? "" : b.group_has_under18 ? "Yes" : "No" });
  rows.push({ k: "Postcode", v: b.postcode ?? "" });
  const from = dayWords(isoOf(b.dates_from));
  const to = dayWords(isoOf(b.dates_to));
  rows.push({ k: "Dates wanted", v: [from && to ? `${from} to ${to}` : from ? `From ${from}` : to ? `Up to ${to}` : "", b.dates_flexible ? "Flexible" : ""].filter(Boolean).join(", ") });
  rows.push({ k: "Budget (club's own charge)", v: labelOf(BUDGETS, b.budget) });
  rows.push({ k: "Best time to call", v: b.call_time ? (CALL_TIME_LABEL[b.call_time] ?? b.call_time) : "" });
  if (b.under_18) rows.push({ k: "Guardian consent", v: b.guardian_consent == null ? "" : b.guardian_consent ? "Yes, ticked on the form" : "No" });
  rows.push({ k: "Understands the risks", v: b.risk_acknowledged == null ? "" : b.risk_acknowledged ? "Yes" : "No" });
  return rows;
}

export type MedicalView =
  | { state: "none" }
  | { state: "given"; text: string; consentAt: Date | null }
  | { state: "cleared"; at: Date };

/** What the new Medical requirements box holds for this booking (not the older "Injuries or conditions" lines in notes). */
export function medicalView(b: BookingRow): MedicalView {
  if (b.medical_requirements_cleared_at) return { state: "cleared", at: b.medical_requirements_cleared_at };
  const text = consentedMedical(b);
  return text ? { state: "given", text, consentAt: b.medical_requirements_consent_at ?? null } : { state: "none" };
}
