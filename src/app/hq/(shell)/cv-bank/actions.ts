"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import {
  KIND_LABEL,
  TAGS,
  TAG_LABEL,
  addCvNote,
  addTestData,
  cvCounts,
  deleteCv,
  getCv,
  insertCv,
  keepForReview,
  markUsed,
  toggleTag,
  updateCv,
  type CvFile,
  type CvInput,
  type CvKind,
  type CvTag,
  type Insurance,
  type Vetting,
} from "@/lib/hq/cvbank";
import { checkCvFile, removeCvFile } from "@/lib/hq/cvFiles";
import { DAYS, LEVELS, type CvDetailInput, type Day, type Level, type YesNo } from "@/lib/hq/cvDetailShared";
import { logAction } from "@/lib/hq/log";

const str = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export type CvFormState = { error: string } | null;

/** Stage 5B fields. Only read when the form carried them (hasDetail), so an old form can never blank them. */
function parseDetail(f: FormData): CvDetailInput | string {
  const whole = (k: string, max: number, what: string): number | null | string => {
    const v = str(f, k, 6);
    if (!v) return null;
    if (!/^\d+$/.test(v) || Number(v) > max) return `${what} should be a whole number from 0 to ${max}.`;
    return Number(v);
  };
  const pounds = (k: string, what: string): number | null | string => {
    const v = str(f, k, 12).replace(/^£/, "").replace(/,/g, "");
    if (!v) return null;
    if (!/^\d+(\.\d{1,2})?$/.test(v) || Number(v) > 100000) return `${what} should be an amount in pounds, like 45 or 45.50.`;
    return Math.round(Number(v) * 100);
  };
  const ageMin = whole("ageMin", 120, "The youngest age");
  const ageMax = whole("ageMax", 120, "The oldest age");
  const miles = whole("travelMiles", 1000, "Travel distance");
  const from = pounds("priceFrom", "The lowest charge");
  const to = pounds("priceTo", "The highest charge");
  for (const x of [ageMin, ageMax, miles, from, to]) if (typeof x === "string") return x;
  const a = ageMin as number | null, b = ageMax as number | null, pf = from as number | null, pt = to as number | null;
  if (a != null && b != null && a > b) return "The youngest age can't be higher than the oldest age.";
  if (pf != null && pt != null && pf > pt) return "The lowest charge can't be higher than the highest charge.";
  const unit = str(f, "priceUnit", 8);
  if (!["", "person", "group"].includes(unit)) return "Please choose per person or per group.";
  if ((pf != null || pt != null) && !unit) return "Please say whether their charge is per person or per group.";
  const yn = (k: string): "" | YesNo | null => {
    const v = str(f, k, 8);
    return v === "" || v === "yes" || v === "no" || v === "unknown" ? (v as "" | YesNo) : null;
  };
  const u18 = yn("takesUnder18");
  const acc = yn("accessOk");
  if (u18 === null || acc === null) return "Please pick from the choices given.";
  const levels = [...new Set(f.getAll("levels").filter((v): v is string => typeof v === "string"))];
  if (levels.some((l) => !(LEVELS as readonly string[]).includes(l))) return "Unknown level.";
  const days = [...new Set(f.getAll("days").filter((v): v is string => typeof v === "string"))];
  if (days.some((d) => !(DAYS as readonly string[]).includes(d))) return "Unknown day.";
  const months = [...new Set(f.getAll("months").map((v) => Number(v)))];
  if (months.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) return "Unknown month.";
  return {
    levels: levels as Level[],
    ageMin: a,
    ageMax: b,
    takesUnder18: u18,
    travelMiles: miles as number | null,
    months: months.sort((x, y) => x - y),
    days: days as Day[],
    availNote: str(f, "availNote", 300),
    priceFromPence: pf,
    priceToPence: pt,
    priceUnit: unit as "" | "person" | "group",
    governingBody: str(f, "governingBody", 200),
    accessOk: acc,
    accessNotes: str(f, "accessNotes", 500),
  };
}

function parse(f: FormData): CvInput | string {
  const kind = str(f, "kind", 10) as CvKind;
  const name = str(f, "name", 120);
  const sportIds = [...new Set(f.getAll("sports").filter((v): v is string => typeof v === "string"))];
  const email = str(f, "email", 254);
  const phone = str(f, "phone", 40);
  let website = str(f, "website", 200);
  const ins = str(f, "insurance", 12) as Insurance;
  const expiry = str(f, "insuranceExpiry", 10);
  const cap = str(f, "capacity", 4);
  const tags = [...new Set(f.getAll("tags").filter((v): v is string => typeof v === "string"))] as CvTag[];
  const vetting = str(f, "vetting", 20) as Vetting;
  const agreed = str(f, "agreed", 10);
  if (!["club", "coach"].includes(kind)) return "Please choose club or coach.";
  if (!name) return "Please add a name.";
  if (sportIds.length === 0) return "Please tick at least one sport.";
  if (sportIds.some((s) => !HQ_SPORTS.some((x) => x.id === s))) return "Please pick sports from the list.";
  if (email && !EMAIL_RE.test(email)) return "That email doesn't look right.";
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  if (website && !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(website)) return "That website doesn't look right.";
  if (!["unknown", "confirmed", "expired"].includes(ins)) return "Please choose the insurance state.";
  if (expiry && !DAY_RE.test(expiry)) return "Please pick the insurance end date from the calendar.";
  const n = cap ? Number.parseInt(cap, 10) : null;
  if (cap && (!Number.isFinite(n) || n! < 1 || n! > 500)) return "Group size should be a number from 1 to 500.";
  if (tags.some((t) => !TAGS.includes(t))) return "Unknown tag.";
  if (!["vetted_cv", "unvetted_lead"].includes(vetting)) return "Please choose vetted CV or lead.";
  let detail: CvDetailInput | undefined;
  if (f.get("hasDetail") === "1") {
    const d = parseDetail(f);
    if (typeof d === "string") return d;
    detail = d;
  }
  return {
    kind,
    name,
    contactPerson: str(f, "contactPerson", 100),
    sportIds,
    town: str(f, "town", 80),
    region: str(f, "region", 80),
    postcode: str(f, "postcode", 10).toUpperCase(),
    email,
    phone,
    website,
    qualifications: str(f, "qualifications", 1500),
    insuranceStatus: ins,
    insuranceExpiry: expiry || null,
    groupCapacity: n,
    priceNote: str(f, "priceNote", 500),
    teachingStyle: str(f, "teachingStyle", 500),
    suitsNotes: str(f, "suitsNotes", 500),
    tags,
    vetting,
    agreedToMatching: agreed === "yes" ? true : agreed === "no" ? false : null,
    detail,
  };
}

const FILE_REFUSED = "That file wasn't accepted. Please use a PDF, JPEG or PNG under 5 MB.";

export async function addCvAction(_prev: CvFormState, formData: FormData): Promise<CvFormState> {
  await requireOwner();
  const c = parse(formData);
  if (typeof c === "string") return { error: c };
  let file: CvFile | null = null;
  const fileUrl = str(formData, "cvFileUrl", 400);
  if (fileUrl) {
    const r = await checkCvFile(fileUrl);
    if (!r.ok) return { error: FILE_REFUSED };
    file = { path: r.path, type: r.type, size: r.size };
  }
  const id = await insertCv(c, file, process.env.VERCEL_ENV !== "production");
  const note = str(formData, "note", 2000);
  if (note) await addCvNote(id, note);
  await logAction("cv_added", await callerHash(), { card: "c1", entityType: "cv", entityId: id, detail: KIND_LABEL[c.kind] });
  revalidatePath("/hq");
  redirect(`/hq/cv-bank/${id}?saved=added`);
}

export async function editCvAction(_prev: CvFormState, formData: FormData): Promise<CvFormState> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if (!(await getCv(id))) redirect("/hq#s2-cv-bank");
  const c = parse(formData);
  if (typeof c === "string") return { error: c };
  let file: CvFile | null | "remove" = null;
  const fileUrl = str(formData, "cvFileUrl", 400);
  if (fileUrl) {
    const r = await checkCvFile(fileUrl);
    if (!r.ok) return { error: FILE_REFUSED };
    file = { path: r.path, type: r.type, size: r.size };
  } else if (formData.get("removeFile") === "on") {
    file = "remove";
  }
  const res = await updateCv(id, c, file);
  if (!res) redirect("/hq#s2-cv-bank");
  await removeCvFile(res.oldFile);
  if (res.changed.length) {
    await logAction("cv_edited", await callerHash(), {
      card: "c1",
      entityType: "cv",
      entityId: id,
      detail: `Changed: ${res.changed.join(", ")}`,
    });
  }
  revalidatePath("/hq");
  redirect(`/hq/cv-bank/${id}?saved=edited`);
}

export async function toggleTagAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const tag = str(formData, "tag", 20) as CvTag;
  const on = str(formData, "on", 3) === "1";
  const backRaw = str(formData, "back", 400);
  const back = /^\/hq(\?[A-Za-z0-9=&%+._~-]*)?#s2-cv-bank$/.test(backRaw) ? backRaw : null;
  if (!TAGS.includes(tag) || !(await getCv(id))) redirect("/hq#s2-cv-bank");
  const r = await toggleTag(id, tag, on);
  if (r !== null) {
    await logAction("cv_tag_changed", await callerHash(), {
      card: "c1",
      entityType: "cv",
      entityId: id,
      detail: `${TAG_LABEL[tag]} ${on ? "on" : "off"}`,
    });
  }
  revalidatePath("/hq");
  redirect(back ?? `/hq/cv-bank/${id}?saved=tag#tags`);
}

export async function markUsedAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if (!(await getCv(id))) redirect("/hq#s2-cv-bank");
  const n = await markUsed(id);
  if (n !== null) {
    await logAction("cv_used_marked", await callerHash(), { card: "c1", entityType: "cv", entityId: id, detail: `Used ${n} time${n === 1 ? "" : "s"}` });
  }
  revalidatePath("/hq");
  redirect(`/hq/cv-bank/${id}?saved=used`);
}

export async function addCvNoteAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const text = str(formData, "note", 2000);
  if (!(await getCv(id))) redirect("/hq#s2-cv-bank");
  if (!text) redirect(`/hq/cv-bank/${id}`);
  await addCvNote(id, text);
  await logAction("cv_note_added", await callerHash(), { card: "c1", entityType: "cv", entityId: id });
  redirect(`/hq/cv-bank/${id}?saved=note#notes`);
}

/** Logs that the contact was copied. The contact itself is never stored in the log. */
export async function logContactCopiedAction(id: string): Promise<void> {
  await requireOwner();
  if (!(await getCv(id))) return;
  await logAction("cv_contact_copied", await callerHash(), { card: "c1", entityType: "cv", entityId: id });
}

export async function keepCvAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if ((await getCv(id)) && (await keepForReview(id))) {
    await logAction("cv_review_kept", await callerHash(), { card: "c1", entityType: "cv", entityId: id });
  }
  revalidatePath("/hq");
  redirect("/hq/due?saved=kept");
}

export async function deleteCvAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  if (formData.get("confirm") !== "on") redirect(`/hq/cv-bank/${id}?saved=confirm#delete`);
  const r = (await getCv(id)) ? await deleteCv(id) : null;
  if (r) {
    await removeCvFile(r.file);
    // No name or contact in the log: only that an entry of this type was deleted.
    await logAction("cv_deleted", await callerHash(), { card: "c1", entityType: "cv", entityId: id, detail: `${KIND_LABEL[r.kind]} entry deleted` });
  }
  revalidatePath("/hq");
  redirect(str(formData, "back", 10) === "due" ? "/hq/due?saved=deleted" : "/hq?cv=deleted#s2-cv-bank");
}

/** Preview only. Adds a few clearly fake "Test data" entries so the screens can be seen. */
export async function addTestDataAction(): Promise<void> {
  await requireOwner();
  if (process.env.VERCEL_ENV !== "preview") redirect("/hq#s2-cv-bank");
  const counts = await cvCounts();
  if (counts.test === 0) {
    const n = await addTestData();
    await logAction("cv_test_data_added", await callerHash(), { card: "c1", entityType: "cv", detail: `${n} fake entries` });
  }
  revalidatePath("/hq");
  redirect("/hq#s2-cv-bank");
}
