/**
 * Stage 5D: the extra enquiry answers (migration 0005_c1_enquiry_detail). Pure helpers and wording only, so the public form,
 * the intake route and HQ share one list and one set of words. No database, no secrets.
 */
export const EXPERIENCE = [
  { value: "never", label: "Never" },
  { value: "few", label: "A few times" },
  { value: "regularly", label: "Regularly" },
] as const;

/** Bands for the club or coach's own charge. Upper limits (pounds) are used by the HQ matching window. */
export const BUDGETS = [
  { value: "up-to-50", label: "Up to £50", max: 50 },
  { value: "50-100", label: "£50 to £100", max: 100 },
  { value: "100-200", label: "£100 to £200", max: 200 },
  { value: "200-400", label: "£200 to £400", max: 400 },
  { value: "over-400", label: "Over £400", max: 100000 },
  { value: "not-sure", label: "Not sure", max: null },
] as const;

export const CALL_TIME_LABEL: Record<string, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" };

export const labelOf = (list: readonly { value: string; label: string }[], v: string | null | undefined) =>
  list.find((o) => o.value === v)?.label ?? "";

export const MEDICAL_MAX = 1000;
export const GOAL_MAX = 300;
export const ENQUIRIES_EMAIL = "enquiries@extremesportspromotions.com";

/** The words on the public form, exactly as agreed. */
export const MEDICAL_LABEL = "Medical requirements";
export const MEDICAL_HELPER = "Anything the club should know so they can cater for you, such as medical conditions, disabilities or access needs";
export const MEDICAL_FORMS_NOTE = "The club may ask you for its own forms.";
export const MEDICAL_GROUP_NOTE = "Please tell the club directly about anyone in your group. You don't need to give us details for other people.";
export const MEDICAL_PRIVATE_NOTE = `This goes into our private system, not an email. If you'd rather, you can tell us by email at ${ENQUIRIES_EMAIL}.`;
export const MEDICAL_CONSENT = `I agree that ESP may store what I've told you here and pass it to the coach or club you introduce me to, so they can plan my session. I can withdraw this at any time by emailing ${ENQUIRIES_EMAIL}.`;
/** Under 18: "my" becomes "my child's" in the last place it matters. */
export const MEDICAL_CONSENT_UNDER18 = MEDICAL_CONSENT.replace("plan my session", "plan my child's session");
/** What the FormSubmit email says instead of the text. */
export const MEDICAL_EMAIL_GIVEN = "Given on the form. Kept in HQ only, not in this email. If you can't find it in HQ, ask them to tell us by email.";
export const MEDICAL_EMAIL_NONE = "None given";
export const MEDICAL_EMAIL_NOT_ASKED = "Not asked on this form. They were told to email us if anything matters.";
/** Shown on the form when the new questions are not switched on yet. */
export const MEDICAL_EMAIL_FALLBACK_NOTE = `If there is anything the club should know about health or access, please tell us by email at ${ENQUIRIES_EMAIL}. We don't ask for it on this form.`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDay(s: string): boolean {
  const m = ISO_DAY.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
export function dayWords(iso: string): string {
  const m = ISO_DAY.exec(iso);
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : "";
}
/** One plain line for preferred_dates, which HQ reads everywhere: "12 June 2027 to 30 June 2027", "Flexible", "Flexible, from 12 June 2027". */
export function datesText(from: string, to: string, flexible: boolean): string {
  const f = isIsoDay(from) ? dayWords(from) : "";
  const t = isIsoDay(to) ? dayWords(to) : "";
  const range = f && t ? (f === t ? f : `${f} to ${t}`) : f ? `From ${f}` : t ? `Up to ${t}` : "";
  if (flexible) return range ? `Flexible, ${range.charAt(0).toLowerCase()}${range.slice(1)}` : "Flexible";
  return range;
}
