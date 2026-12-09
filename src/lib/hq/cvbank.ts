import "server-only";
import { query, transaction } from "@/lib/db";
import { HQ_SPORTS, isUuid } from "@/lib/hq/bookings";
import { detailChangedNames, detailFromRow, type CvDetailColumns, type CvDetailInput } from "@/lib/hq/cvDetailShared";

/**
 * Card 1, Section 2: CV Bank. Matthew's private library of clubs and coaches.
 * It starts empty: nothing is imported. All SQL is parameterised. Nothing here sends anything.
 *
 * Retention: each entry is reviewed 24 months after the last contact (added, edited, a note, or marked
 * as used). Entries past that date show on the monthly "Due for deletion" list. Nothing is ever deleted
 * automatically; only Matthew's own Delete press removes an entry.
 */

export type CvKind = "club" | "coach";
import { TAGS, TAG_LABEL, type CvTag } from "@/lib/hq/cvTags";
export { TAGS, TAG_LABEL };
export type { CvTag };
export type Insurance = "unknown" | "confirmed" | "expired";
export type Vetting = "vetted_cv" | "unvetted_lead";

export const KIND_LABEL: Record<CvKind, string> = { club: "Club", coach: "Coach" };
export const INSURANCE_LABEL: Record<Insurance, string> = {
  unknown: "Not checked",
  confirmed: "Confirmed",
  expired: "Expired",
};
export const VETTING_LABEL: Record<Vetting, string> = { vetted_cv: "Vetted CV", unvetted_lead: "Lead, not vetted yet" };

export const cvSportLabels = (ids: string[]) =>
  ids.map((id) => HQ_SPORTS.find((s) => s.id === id)?.label ?? id).join(", ");

export type CvRow = CvDetailColumns & {
  id: string;
  created_at: Date;
  updated_at: Date;
  kind: CvKind;
  name: string;
  contact_person: string;
  sport_ids: string[];
  town: string;
  region: string;
  postcode: string;
  lat: number | null;
  lng: number | null;
  email: string;
  phone: string;
  website: string;
  qualifications: string;
  insurance_status: Insurance;
  insurance_expiry: Date | null;
  group_capacity: number | null;
  price_note: string;
  teaching_style: string;
  suits_notes: string;
  tags: CvTag[];
  vetting: Vetting;
  source: string;
  agreed_to_matching: boolean | null;
  last_contact_at: Date;
  last_used_at: Date | null;
  times_used: number;
  cv_file_path: string | null;
  cv_file_type: string | null;
  cv_file_size: number | null;
  review_by: Date;
  is_test: boolean;
  review_due: boolean;
  latest_note: string | null;
  miles: number | null;
};

export type CvInput = {
  kind: CvKind;
  name: string;
  contactPerson: string;
  sportIds: string[];
  town: string;
  region: string;
  postcode: string;
  email: string;
  phone: string;
  website: string;
  qualifications: string;
  insuranceStatus: Insurance;
  insuranceExpiry: string | null; // yyyy-mm-dd
  groupCapacity: number | null;
  priceNote: string;
  teachingStyle: string;
  suitsNotes: string;
  tags: CvTag[];
  vetting: Vetting;
  agreedToMatching: boolean | null;
  /** Stage 5B. Left out (undefined) when the form did not carry the new fields, so nothing is touched. */
  detail?: CvDetailInput;
};

/** Field names in the order shown, used for the "what changed" line in the activity log (names only). */
export const FIELD_LABEL: Record<Exclude<keyof CvInput, "detail">, string> = {
  kind: "type",
  name: "name",
  contactPerson: "contact person",
  sportIds: "sports",
  town: "town",
  region: "region",
  postcode: "postcode",
  email: "email",
  phone: "phone",
  website: "website",
  qualifications: "qualifications",
  insuranceStatus: "insurance",
  insuranceExpiry: "insurance end date",
  groupCapacity: "group size",
  priceNote: "prices",
  teachingStyle: "teaching style",
  suitsNotes: "suits",
  tags: "tags",
  vetting: "vetted or lead",
  agreedToMatching: "agreed to matching",
};

// ---------- Place lookup (postcodes.io: no key, sends only a postcode or town name) ----------

const POSTCODE_RE = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s*[0-9][A-Z]{2}$/i;
const OUTCODE_RE = /^[A-Z]{1,2}[0-9][A-Z0-9]?$/i;

export async function geocode(place: string): Promise<{ lat: number; lng: number } | null> {
  const p = place.trim().slice(0, 60);
  if (!p) return null;
  const get = async (url: string) => {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(3000) }).catch(() => null);
    if (!res || !res.ok) return null;
    return (await res.json().catch(() => null)) as { result?: unknown } | null;
  };
  const enc = encodeURIComponent(p);
  if (POSTCODE_RE.test(p)) {
    const j = (await get(`https://api.postcodes.io/postcodes/${enc}`)) as { result?: { latitude: number; longitude: number } } | null;
    if (j?.result) return { lat: j.result.latitude, lng: j.result.longitude };
  }
  if (OUTCODE_RE.test(p)) {
    const j = (await get(`https://api.postcodes.io/outcodes/${enc}`)) as { result?: { latitude: number; longitude: number } } | null;
    if (j?.result?.latitude != null) return { lat: j.result.latitude, lng: j.result.longitude };
  }
  const j = (await get(`https://api.postcodes.io/places?q=${enc}&limit=1`)) as {
    result?: { latitude: number; longitude: number }[];
  } | null;
  const r = j?.result?.[0];
  return r ? { lat: r.latitude, lng: r.longitude } : null;
}

// ---------- List, search and filters ----------

export type CvSort = "name" | "recent" | "used" | "near";
export type CvFilters = {
  q: string;
  sport: string;
  loc: string;
  tags: CvTag[];
  vetting: "" | Vetting;
  kind: "" | CvKind;
  due: boolean;
  near: { lat: number; lng: number } | null;
  miles: number;
  sort: CvSort;
};

const like = (s: string) => `%${s.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
const DISTANCE = (a: string, b: string) =>
  `(3958.8 * 2 * asin(sqrt(power(sin(radians(c.lat - ${a}) / 2), 2) + cos(radians(${a})) * cos(radians(c.lat)) * power(sin(radians(c.lng - ${b}) / 2), 2))))`;

const COLS = `c.*, (c.review_by < now()) AS review_due, (SELECT n.text FROM hq_c1_cv_notes n WHERE n.cv_id = c.id ORDER BY n.at DESC LIMIT 1) AS latest_note`;

export async function listCvs(f: CvFilters): Promise<CvRow[]> {
  const params: unknown[] = [];
  const where: string[] = ["true"];
  const p = (v: unknown) => (params.push(v), `$${params.length}`);
  if (f.q) {
    const k = p(like(f.q));
    where.push(`(c.name ILIKE ${k} OR c.contact_person ILIKE ${k} OR c.town ILIKE ${k} OR c.region ILIKE ${k}
                 OR c.qualifications ILIKE ${k} OR c.suits_notes ILIKE ${k} OR c.teaching_style ILIKE ${k}
                 OR EXISTS (SELECT 1 FROM hq_c1_cv_notes n WHERE n.cv_id = c.id AND n.text ILIKE ${k}))`);
  }
  if (f.sport === "none") where.push("coalesce(cardinality(c.sport_ids), 0) = 0");
  else if (f.sport) where.push(`${p(f.sport)} = ANY (c.sport_ids)`);
  if (f.loc) {
    const k = p(like(f.loc));
    where.push(`(c.town ILIKE ${k} OR c.region ILIKE ${k} OR c.postcode ILIKE ${k} OR c.name ILIKE ${k})`);
  }
  if (f.tags.length) where.push(`c.tags @> ${p(f.tags)}::text[]`);
  if (f.vetting) where.push(`c.vetting = ${p(f.vetting)}`);
  if (f.kind) where.push(`c.kind = ${p(f.kind)}`);
  if (f.due) where.push("c.review_by < now()");
  let dist = "NULL::double precision";
  if (f.near) {
    dist = DISTANCE(p(f.near.lat), p(f.near.lng));
    where.push(`c.lat IS NOT NULL AND ${dist} <= ${p(f.miles)}`);
  }
  const dnuLast = "('do_not_use' = ANY (c.tags))";
  const order: Record<CvSort, string> = {
    name: `${dnuLast}, lower(c.name)`,
    recent: `${dnuLast}, c.created_at DESC`,
    used: `${dnuLast}, c.last_used_at DESC NULLS LAST, lower(c.name)`,
    near: f.near ? `${dnuLast}, miles ASC` : `${dnuLast}, lower(c.name)`,
  };
  const ord = f.due ? "c.review_by ASC" : order[f.sort];
  return query<CvRow>(
    `SELECT ${COLS}, ${dist} AS miles FROM hq_c1_cvs c WHERE ${where.join(" AND ")} ORDER BY ${ord} LIMIT 300`,
    params,
  );
}

export async function cvCounts(): Promise<{ total: number; due: number; test: number }> {
  const [r] = await query<{ total: number; due: number; test: number }>(
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE review_by < now())::int AS due,
            count(*) FILTER (WHERE is_test)::int AS test FROM hq_c1_cvs`,
  );
  return r;
}

export type SportCount = { sport_id: string; total: number; vetted: number; leads: number; dnu: number };

/** How many entries cover each sport (an entry covering several sports counts under each), plus those with no sport set. Read only. */
export async function cvSportCounts(): Promise<{ bySport: SportCount[]; none: number }> {
  const [bySport, [none]] = await Promise.all([
    query<SportCount>(
      `SELECT s.sport AS sport_id, count(*)::int AS total,
              count(*) FILTER (WHERE c.vetting = 'vetted_cv')::int AS vetted,
              count(*) FILTER (WHERE c.vetting = 'unvetted_lead')::int AS leads,
              count(*) FILTER (WHERE 'do_not_use' = ANY (c.tags))::int AS dnu
         FROM hq_c1_cvs c CROSS JOIN LATERAL unnest(c.sport_ids) AS s(sport)
        GROUP BY s.sport`,
    ),
    query<{ n: number }>("SELECT count(*)::int AS n FROM hq_c1_cvs WHERE coalesce(cardinality(sport_ids), 0) = 0"),
  ]);
  return { bySport, none: none?.n ?? 0 };
}

export async function getCv(id: string): Promise<CvRow | null> {
  if (!isUuid(id)) return null;
  const [row] = await query<CvRow>(`SELECT ${COLS}, NULL::double precision AS miles FROM hq_c1_cvs c WHERE c.id = $1`, [id]);
  return row ?? null;
}

/** Entries due for review (24 months after last contact), for the monthly list. */
export async function cvsDueForDeletion(): Promise<CvRow[]> {
  return query<CvRow>(
    `SELECT ${COLS}, NULL::double precision AS miles FROM hq_c1_cvs c WHERE c.review_by < now() ORDER BY c.review_by ASC LIMIT 500`,
  );
}

// ---------- Stage 5B: coach detail columns (migration 0006) ----------

const dg = globalThis as unknown as { __hqDetail?: { ok: boolean; at: number } };

/**
 * True when migration 0006 has been applied. The answer "yes" is kept for the life of the server instance;
 * "no" is re-checked every minute. If the database can't say, we treat it as "no", so the screens carry on
 * without the new fields instead of failing. Reads use c.*, so a missing column is just undefined.
 */
export async function cvDetailAvailable(): Promise<boolean> {
  const c = dg.__hqDetail;
  if (c && (c.ok || Date.now() - c.at < 60_000)) return c.ok;
  let ok = false;
  try {
    const rows = await query<{ n: number }>(
      `SELECT count(*)::int AS n FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'hq_c1_cvs'
          AND column_name IN ('levels_coached','age_min','age_max','accepts_under_18','travel_radius_miles','availability_months',
            'availability_days','availability_note','price_from_pence','price_to_pence','price_unit','governing_body',
            'accommodates_access','access_notes')`,
    );
    ok = rows[0]?.n === 14;
  } catch {
    ok = false;
  }
  dg.__hqDetail = { ok, at: Date.now() };
  return ok;
}

/** Writes the 14 detail columns for one entry. Does nothing if migration 0006 isn't there. Returns changed field names. */
async function saveCvDetail(id: string, d: CvDetailInput, old: CvRow | null): Promise<string[]> {
  if (!(await cvDetailAvailable())) return [];
  await query(
    `UPDATE hq_c1_cvs SET levels_coached=$2, age_min=$3, age_max=$4, accepts_under_18=$5, travel_radius_miles=$6,
       availability_months=$7, availability_days=$8, availability_note=$9, price_from_pence=$10, price_to_pence=$11,
       price_unit=$12, governing_body=$13, accommodates_access=$14, access_notes=$15 WHERE id=$1`,
    [
      id,
      d.levels.length ? d.levels : null,
      d.ageMin, d.ageMax,
      d.takesUnder18 || null,
      d.travelMiles,
      d.months.length ? d.months : null,
      d.days.length ? d.days : null,
      d.availNote || null,
      d.priceFromPence, d.priceToPence,
      d.priceUnit || null,
      d.governingBody || null,
      d.accessOk || null,
      d.accessNotes || null,
    ],
  );
  return old ? detailChangedNames(detailFromRow(old), d) : [];
}

// ---------- Writes ----------

const RETAIN = "now() + interval '24 months'";

export async function insertCv(c: CvInput, file: CvFile | null, isTest: boolean): Promise<string> {
  const geo = await geocode(c.postcode || c.town);
  const [row] = await query<{ id: string }>(
    `INSERT INTO hq_c1_cvs (kind, name, contact_person, sport_ids, town, region, postcode, lat, lng, email, phone, website,
       qualifications, insurance_status, insurance_expiry, group_capacity, price_note, teaching_style, suits_notes, tags,
       vetting, source, agreed_to_matching, cv_file_path, cv_file_type, cv_file_size, is_test)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'manual',$22,$23,$24,$25,$26)
     RETURNING id`,
    [
      c.kind, c.name, c.contactPerson, c.sportIds, c.town, c.region, c.postcode, geo?.lat ?? null, geo?.lng ?? null,
      c.email, c.phone, c.website, c.qualifications, c.insuranceStatus, c.insuranceExpiry, c.groupCapacity, c.priceNote,
      c.teachingStyle, c.suitsNotes, c.tags, c.vetting, c.agreedToMatching, file?.path ?? null, file?.type ?? null,
      file?.size ?? null, isTest,
    ],
  );
  if (c.detail) await saveCvDetail(row.id, c.detail, null);
  return row.id;
}

export type CvFile = { path: string; type: string; size: number };

/** Saves an edit. Returns the names of the fields that changed (never their values), and any replaced file. */
export async function updateCv(
  id: string,
  c: CvInput,
  file: CvFile | null | "remove",
): Promise<{ changed: string[]; oldFile: string | null } | null> {
  const old = await getCv(id);
  if (!old) return null;
  const before: Record<Exclude<keyof CvInput, "detail">, unknown> = {
    kind: old.kind,
    name: old.name,
    contactPerson: old.contact_person,
    sportIds: [...old.sport_ids].sort().join(","),
    town: old.town,
    region: old.region,
    postcode: old.postcode,
    email: old.email,
    phone: old.phone,
    website: old.website,
    qualifications: old.qualifications,
    insuranceStatus: old.insurance_status,
    insuranceExpiry: old.insurance_expiry ? isoDay(old.insurance_expiry) : null,
    groupCapacity: old.group_capacity,
    priceNote: old.price_note,
    teachingStyle: old.teaching_style,
    suitsNotes: old.suits_notes,
    tags: [...old.tags].sort().join(","),
    vetting: old.vetting,
    agreedToMatching: old.agreed_to_matching,
  };
  const after: Record<Exclude<keyof CvInput, "detail">, unknown> = { ...c, sportIds: [...c.sportIds].sort().join(","), tags: [...c.tags].sort().join(",") };
  const changed = (Object.keys(FIELD_LABEL) as Exclude<keyof CvInput, "detail">[]).filter((k) => before[k] !== after[k]).map((k) => FIELD_LABEL[k]);
  if (file) changed.push(file === "remove" ? "CV file removed" : "CV file");
  const placeChanged = old.postcode !== c.postcode || old.town !== c.town;
  const geo = placeChanged ? await geocode(c.postcode || c.town) : old.lat != null && old.lng != null ? { lat: old.lat, lng: old.lng } : null;
  const f = file === "remove" ? null : file ?? (old.cv_file_path ? { path: old.cv_file_path, type: old.cv_file_type ?? "", size: old.cv_file_size ?? 0 } : null);
  await query(
    `UPDATE hq_c1_cvs SET kind=$2, name=$3, contact_person=$4, sport_ids=$5, town=$6, region=$7, postcode=$8, lat=$9, lng=$10,
       email=$11, phone=$12, website=$13, qualifications=$14, insurance_status=$15, insurance_expiry=$16, group_capacity=$17,
       price_note=$18, teaching_style=$19, suits_notes=$20, tags=$21, vetting=$22, agreed_to_matching=$23,
       cv_file_path=$24, cv_file_type=$25, cv_file_size=$26,
       updated_at=now(), last_contact_at=now(), review_by=GREATEST(review_by, ${RETAIN})
     WHERE id=$1`,
    [
      id, c.kind, c.name, c.contactPerson, c.sportIds, c.town, c.region, c.postcode, geo?.lat ?? null, geo?.lng ?? null,
      c.email, c.phone, c.website, c.qualifications, c.insuranceStatus, c.insuranceExpiry, c.groupCapacity, c.priceNote,
      c.teachingStyle, c.suitsNotes, c.tags, c.vetting, c.agreedToMatching, f?.path ?? null, f?.type ?? null, f?.size ?? null,
    ],
  );
  if (c.detail) changed.push(...(await saveCvDetail(id, c.detail, old)));
  const oldFile = file && old.cv_file_path && (file === "remove" || file.path !== old.cv_file_path) ? old.cv_file_path : null;
  return { changed, oldFile };
}

/**
 * Stage 5C: a coach-side edit made in the matching window, saved back to the CV entry (only after a confirming tap).
 * Builds a full input from the saved entry, changes only the named fields, and uses the normal edit path.
 * Detail fields are skipped if migration 0006 isn't applied. Returns the field names that changed (never values).
 */
export type CvPatch = {
  sportIds?: string[];
  groupCapacity?: number | null;
  insuranceStatus?: Insurance;
  insuranceExpiry?: string | null;
  detail?: Partial<CvDetailInput>;
};
export async function patchCv(id: string, p: CvPatch): Promise<{ changed: string[]; skippedDetail: boolean } | null> {
  const old = await getCv(id);
  if (!old) return null;
  const hasDetail = await cvDetailAvailable();
  const detail = hasDetail ? { ...detailFromRow(old), ...(p.detail ?? {}) } : undefined;
  const input: CvInput = {
    kind: old.kind,
    name: old.name,
    contactPerson: old.contact_person,
    sportIds: p.sportIds ?? old.sport_ids,
    town: old.town,
    region: old.region,
    postcode: old.postcode,
    email: old.email,
    phone: old.phone,
    website: old.website,
    qualifications: old.qualifications,
    insuranceStatus: p.insuranceStatus ?? old.insurance_status,
    insuranceExpiry: p.insuranceExpiry !== undefined ? p.insuranceExpiry : old.insurance_expiry ? isoDay(old.insurance_expiry) : null,
    groupCapacity: p.groupCapacity !== undefined ? p.groupCapacity : old.group_capacity,
    priceNote: old.price_note,
    teachingStyle: old.teaching_style,
    suitsNotes: old.suits_notes,
    tags: old.tags,
    vetting: old.vetting,
    agreedToMatching: old.agreed_to_matching,
    detail,
  };
  const r = await updateCv(id, input, null);
  return r ? { changed: r.changed, skippedDetail: !hasDetail && Boolean(p.detail) } : null;
}

/** One-tap tag switch. Returns the new state, or null if nothing changed. Tag edits are not "contact". */
export async function toggleTag(id: string, tag: CvTag, on: boolean): Promise<boolean | null> {
  const rows = await query(
    on
      ? "UPDATE hq_c1_cvs SET tags = array_append(tags, $2), updated_at = now() WHERE id = $1 AND NOT ($2 = ANY (tags)) RETURNING id"
      : "UPDATE hq_c1_cvs SET tags = array_remove(tags, $2), updated_at = now() WHERE id = $1 AND $2 = ANY (tags) RETURNING id",
    [id, tag],
  );
  return rows.length ? on : null;
}

export async function markUsed(id: string): Promise<number | null> {
  const [r] = await query<{ times_used: number }>(
    `UPDATE hq_c1_cvs SET last_used_at = now(), times_used = times_used + 1, updated_at = now(), last_contact_at = now(),
            review_by = GREATEST(review_by, ${RETAIN}) WHERE id = $1 RETURNING times_used`,
    [id],
  );
  return r?.times_used ?? null;
}

export type CvNote = { id: string; at: Date; text: string };

export async function listCvNotes(id: string): Promise<CvNote[]> {
  return query<CvNote>("SELECT id, at, text FROM hq_c1_cv_notes WHERE cv_id = $1 ORDER BY at DESC", [id]);
}

/** Notes are append-only. Adding one counts as contact, so it pushes back the review date. */
export async function addCvNote(id: string, text: string): Promise<void> {
  await transaction(async (c) => {
    await c.query("INSERT INTO hq_c1_cv_notes (cv_id, text) VALUES ($1, $2)", [id, text]);
    await c.query(
      `UPDATE hq_c1_cvs SET updated_at = now(), last_contact_at = now(), review_by = GREATEST(review_by, ${RETAIN}) WHERE id = $1`,
      [id],
    );
  });
}

/** From the monthly list: Matthew decides to keep an entry. Starts a new 24 months from today. */
export async function keepForReview(id: string): Promise<boolean> {
  const rows = await query(`UPDATE hq_c1_cvs SET review_by = ${RETAIN}, updated_at = now() WHERE id = $1 RETURNING id`, [id]);
  return rows.length === 1;
}

/** Matthew's own Delete press. Removes the entry and its notes for good. Returns the CV file to remove too. */
export async function deleteCv(id: string): Promise<{ kind: CvKind; file: string | null } | null> {
  const [r] = await query<{ kind: CvKind; cv_file_path: string | null }>(
    "DELETE FROM hq_c1_cvs WHERE id = $1 RETURNING kind, cv_file_path",
    [id],
  );
  return r ? { kind: r.kind, file: r.cv_file_path } : null;
}

export async function allCvsForExport(): Promise<CvRow[]> {
  return query<CvRow>(`SELECT ${COLS}, NULL::double precision AS miles FROM hq_c1_cvs c ORDER BY lower(c.name)`);
}

export const isoDay = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// ---------- Preview only: clearly fake "Test data" so the screens can be seen ----------

export async function addTestData(): Promise<number> {
  const rows: [CvInput, string | null][] = [
    [
      {
        kind: "club", name: "Test data – Skyline Skydiving Club", contactPerson: "Test Person", sportIds: ["skydiving"],
        town: "Hinton-in-the-Hedges", region: "Northamptonshire", postcode: "", email: "test.skyline@example.com",
        phone: "01234 000001", website: "https://example.com", qualifications: "Test data: example qualification",
        insuranceStatus: "confirmed", insuranceExpiry: null, groupCapacity: 12, priceNote: "Test data: tandem price on request",
        teachingStyle: "Calm, step by step (test)", suitsNotes: "First-timers and small groups (test)",
        tags: ["preferred", "verified", "available"], vetting: "vetted_cv", agreedToMatching: true,
      },
      null,
    ],
    [
      {
        kind: "coach", name: "Test data – Alex Example (surf coach)", contactPerson: "", sportIds: ["surfing", "kayaking"],
        town: "Newquay", region: "Cornwall", postcode: "TR7 1DU", email: "test.alex@example.com", phone: "07000 000002",
        website: "", qualifications: "Test data: example surf coach level 2", insuranceStatus: "confirmed",
        insuranceExpiry: "2027-01-02", groupCapacity: 6, priceNote: "", teachingStyle: "Lively, lots of water time (test)",
        suitsNotes: "Teens and families (test)", tags: ["available"], vetting: "vetted_cv", agreedToMatching: true,
      },
      null,
    ],
    [
      {
        kind: "club", name: "Test data – Peak Climbing Club", contactPerson: "Test Contact", sportIds: ["mountaineering"],
        town: "Keswick", region: "Cumbria", postcode: "CA12 5JR", email: "test.peak@example.com", phone: "",
        website: "", qualifications: "", insuranceStatus: "unknown", insuranceExpiry: null, groupCapacity: null,
        priceNote: "", teachingStyle: "", suitsNotes: "", tags: [], vetting: "unvetted_lead", agreedToMatching: null,
      },
      "25 months",
    ],
    [
      {
        kind: "coach", name: "Test data – Sam Sample (moto coach)", contactPerson: "", sportIds: ["motocross"],
        town: "Leeds", region: "West Yorkshire", postcode: "", email: "test.sam@example.com", phone: "07000 000004",
        website: "", qualifications: "Test data: example licence", insuranceStatus: "expired", insuranceExpiry: "2026-06-30",
        groupCapacity: 4, priceNote: "", teachingStyle: "", suitsNotes: "", tags: ["do_not_use"], vetting: "vetted_cv",
        agreedToMatching: false,
      },
      null,
    ],
  ];
  let n = 0;
  for (const [c, backdate] of rows) {
    const id = await insertCv(c, null, true);
    if (backdate) {
      // Pretend the last contact was long ago, so it shows on the "Due for deletion" list.
      await query(
        `UPDATE hq_c1_cvs SET created_at = now() - $2::interval, last_contact_at = now() - $2::interval,
                review_by = now() - $2::interval + interval '24 months' WHERE id = $1`,
        [id, backdate],
      );
    }
    await addCvNote(id, "Test data: this is a fake private note for the preview.");
    if (backdate) {
      await query("UPDATE hq_c1_cv_notes SET at = now() - $2::interval WHERE cv_id = $1", [id, backdate]);
      await query(
        "UPDATE hq_c1_cvs SET last_contact_at = now() - $2::interval, review_by = now() - $2::interval + interval '24 months' WHERE id = $1",
        [id, backdate],
      );
    }
    n++;
  }
  return n;
}
