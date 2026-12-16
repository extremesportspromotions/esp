import "server-only";
import { geocode, getCv, type CvRow } from "@/lib/hq/cvbank";
import { HQ_SPORTS, consentedMedical, getBooking, answeredBookingDetail, type BookingRow } from "@/lib/hq/bookings";
import { BUDGETS, EXPERIENCE, labelOf } from "@/lib/enquiryDetail";
import { detailFromRow, hasDetailColumns } from "@/lib/hq/cvDetailShared";
import { getMatch, type MatchRow } from "@/lib/hq/organiser";
import { evaluatePair, milesBetween, type CoachSource, type PairResult, type RowId, type StudentSource } from "@/lib/hq/pair";

/** Stage 5C: reads only. Puts the booking, the match form and the chosen CV entry through the pure sums in pair.ts. */

const sportLabel = (id: string) => HQ_SPORTS.find((s) => s.id === id)?.label ?? id;
const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export function studentSource(m: MatchRow, b: BookingRow): StudentSource {
  return {
    sport_id: m.sport_id || b.sport_id,
    kind: b.kind,
    age_band: b.age_band,
    travel: b.travel,
    under_18: b.under_18,
    form: { level: m.form.level, dates: m.form.dates, location: m.form.location, groupSize: m.form.groupSize, under18: m.form.under18 },
    detail: answeredBookingDetail(b),
    experience: labelOf(EXPERIENCE, b.experience),
    ageYears: b.age_years ?? null,
    flexible: b.dates_flexible === true,
    budgetMax: BUDGETS.find((o) => o.value === b.budget)?.max ?? null,
    medical: consentedMedical(b),
  };
}

export function coachSource(cv: CvRow | null): CoachSource | null {
  if (!cv) return null;
  const d = detailFromRow(cv);
  return {
    sport_ids: cv.sport_ids,
    levels: d.levels,
    ageMin: d.ageMin,
    ageMax: d.ageMax,
    takesUnder18: d.takesUnder18,
    radius: d.travelMiles,
    months: d.months,
    days: d.days,
    availNote: d.availNote,
    priceFrom: d.priceFromPence,
    priceTo: d.priceToPence,
    priceUnit: d.priceUnit,
    priceNote: cv.price_note ?? "",
    capacity: cv.group_capacity,
    insuranceStatus: cv.insurance_status === "confirmed" || cv.insurance_status === "expired" ? cv.insurance_status : "unknown",
    insuranceExpiry: cv.insurance_expiry ? isoDay(cv.insurance_expiry) : "",
    accessOk: d.accessOk,
    accessNotes: d.accessNotes,
    hasDetail: hasDetailColumns(cv),
  };
}

export type PairView = { result: PairResult; coachTown: string; hasDetail: boolean; cv: CvRow | null };

/** withDistance: looks up the student's town (postcodes.io, town name only). Left off when only the blockers are needed. */
export async function buildPairView(m: MatchRow, b: BookingRow, cv: CvRow | null, withDistance: boolean): Promise<PairView> {
  const coach = coachSource(cv);
  const student = studentSource(m, b);
  const town = (m.pair.s.town ?? m.form.location).trim();
  let miles: number | null = null;
  if (withDistance && cv && cv.lat != null && cv.lng != null && town) {
    const g = await geocode(town);
    if (g) miles = milesBetween(g, { lat: cv.lat, lng: cv.lng });
  }
  const coachTown = cv ? [cv.town, cv.postcode].filter(Boolean).join(", ") : "";
  const result = evaluatePair({ student, coach, edits: m.pair, miles, coachTown, cvId: cv?.id ?? null, sportLabel });
  return { result, coachTown, hasDetail: coach?.hasDetail ?? true, cv };
}

/** The red rows that currently stop "Mark as matched". No network. */
export async function pairBlockers(matchId: string): Promise<RowId[]> {
  const m = await getMatch(matchId);
  if (!m) return [];
  const [b, cv] = await Promise.all([getBooking(m.booking_id), m.cv_id ? getCv(m.cv_id) : Promise.resolve(null)]);
  if (!b) return [];
  return (await buildPairView(m, b, cv, false)).result.blockers;
}
