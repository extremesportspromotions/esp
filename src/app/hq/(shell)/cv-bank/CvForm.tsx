"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { DAYS, DAY_LABEL, LEVELS, LEVEL_LABEL, MONTH_LABEL } from "@/lib/hq/cvDetailShared";
import type { CvFormState } from "./actions";

type Opt = { id: string; label: string };
export type CvFormValues = {
  id?: string;
  kind: "club" | "coach";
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
  insurance: "unknown" | "confirmed" | "expired";
  insuranceExpiry: string;
  capacity: string;
  priceNote: string;
  teachingStyle: string;
  suitsNotes: string;
  tags: string[];
  vetting: "vetted_cv" | "unvetted_lead";
  agreed: "yes" | "no" | "";
  hasFile: boolean;
  // Stage 5B (only used when the database has the new columns)
  levels: string[];
  ageMin: string;
  ageMax: string;
  takesUnder18: "" | "yes" | "no" | "unknown";
  travelMiles: string;
  months: number[];
  days: string[];
  availNote: string;
  priceFrom: string;
  priceTo: string;
  priceUnit: "" | "person" | "group";
  governingBody: string;
  accessOk: "" | "yes" | "no" | "unknown";
  accessNotes: string;
};

export const EMPTY_CV: CvFormValues = {
  kind: "club", name: "", contactPerson: "", sportIds: [], town: "", region: "", postcode: "", email: "", phone: "",
  website: "", qualifications: "", insurance: "unknown", insuranceExpiry: "", capacity: "", priceNote: "",
  teachingStyle: "", suitsNotes: "", tags: [], vetting: "vetted_cv", agreed: "", hasFile: false,
  levels: [], ageMin: "", ageMax: "", takesUnder18: "", travelMiles: "", months: [], days: [], availNote: "", priceFrom: "",
  priceTo: "", priceUnit: "", governingBody: "", accessOk: "", accessNotes: "",
};

const field = "min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const area = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base";
const lab = "mb-1 block text-sm font-bold text-[#0E2141]";
const legend = "text-base font-extrabold text-[#0E2141]";
const MAX = 5 * 1024 * 1024;
const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

async function sniff(f: File): Promise<string | null> {
  const b = new Uint8Array(await f.slice(0, 8).arrayBuffer());
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return "application/pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
  return null;
}

export default function CvForm({
  action,
  sports,
  tags,
  initial,
  uploads,
  submitLabel,
  detailEnabled = false,
}: {
  action: (prev: CvFormState, fd: FormData) => Promise<CvFormState>;
  sports: Opt[];
  tags: Opt[];
  initial: CvFormValues;
  uploads: boolean;
  submitLabel: string;
  /** True once migration 0006 is applied. When false the two new groups are left out. */
  detailEnabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState<CvFormState, FormData>(action, null);
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // The file goes straight to the private store first; the form then sends only its address.
  // Submitting through startTransition (not the form's action prop) keeps what was typed if there's an error.
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const f = fileRef.current?.files?.[0];
    setFileError("");
    if (f) {
      const type = await sniff(f);
      if (!type) return setFileError("That file isn't a PDF, JPEG or PNG.");
      if (f.size > MAX) return setFileError("That file is over 5 MB. Please use a smaller one.");
      setUploading(true);
      try {
        const { uploadPresigned } = await import("@vercel/blob/client");
        const res = await uploadPresigned(`hq-cvbank/${crypto.randomUUID()}.${EXT[type]}`, f, {
          access: "private",
          handleUploadUrl: "/hq/cv-bank/upload",
          contentType: type,
        });
        fd.set("cvFileUrl", res.url);
      } catch {
        setUploading(false);
        return setFileError("Sorry, the file didn't upload. Try again, or save without it.");
      }
      setUploading(false);
    }
    startTransition(() => formAction(fd));
  }

  const v = initial;
  return (
    <form onSubmit={onSubmit} noValidate={false} className="space-y-6">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}

      <fieldset className="space-y-3">
        <legend className={legend}>Who</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Club or coach">
          {(["club", "coach"] as const).map((k) => (
            <label key={k} className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-base font-semibold has-[:checked]:border-[#0E2141] has-[:checked]:bg-[#0E2141] has-[:checked]:text-white">
              <input type="radio" name="kind" value={k} defaultChecked={v.kind === k} className="sr-only" />
              {k === "club" ? "Club" : "Coach"}
            </label>
          ))}
        </div>
        <div>
          <label className={lab} htmlFor="name">Club or coach name</label>
          <input id="name" name="name" required maxLength={120} defaultValue={v.name} className={field} autoComplete="off" />
        </div>
        <div>
          <label className={lab} htmlFor="contactPerson">Contact person (clubs)</label>
          <input id="contactPerson" name="contactPerson" maxLength={100} defaultValue={v.contactPerson} className={field} autoComplete="off" />
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Sports</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {sports.map((s) => (
            <label key={s.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm has-[:checked]:border-[#C9A96A] has-[:checked]:bg-[#C9A96A]/15">
              <input type="checkbox" name="sports" value={s.id} defaultChecked={v.sportIds.includes(s.id)} className="h-5 w-5 shrink-0" />
              <span className="min-w-0 break-words">{s.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className={legend}>Where</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={lab} htmlFor="town">Town</label>
            <input id="town" name="town" maxLength={80} defaultValue={v.town} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="region">County or region</label>
            <input id="region" name="region" maxLength={80} defaultValue={v.region} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="postcode">Postcode</label>
            <input id="postcode" name="postcode" maxLength={10} defaultValue={v.postcode} className={`${field} uppercase`} autoComplete="off" />
          </div>
        </div>
        <p className="text-sm text-slate-600">The postcode (or town) is used for &ldquo;Near a postcode or town&rdquo; searches.</p>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className={legend}>Contact</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={lab} htmlFor="email">Email</label>
            <input id="email" name="email" type="email" maxLength={254} defaultValue={v.email} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" maxLength={40} defaultValue={v.phone} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="website">Website</label>
            <input id="website" name="website" inputMode="url" maxLength={200} defaultValue={v.website} className={field} autoComplete="off" />
          </div>
        </div>
      </fieldset>

      {detailEnabled ? <DetailGroups v={v} /> : null}

      <fieldset className="space-y-3">
        <legend className={legend}>Checks</legend>
        <div>
          <label className={lab} htmlFor="qualifications">Qualifications</label>
          <textarea id="qualifications" name="qualifications" rows={2} maxLength={1500} defaultValue={v.qualifications} className={area} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={lab} htmlFor="insurance">Insurance</label>
            <select id="insurance" name="insurance" defaultValue={v.insurance} className={field}>
              <option value="unknown">Not checked</option>
              <option value="confirmed">Confirmed</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="insuranceExpiry">Insurance ends</label>
            <input id="insuranceExpiry" name="insuranceExpiry" type="date" defaultValue={v.insuranceExpiry} className={field} />
          </div>
          <div>
            <label className={lab} htmlFor="capacity">Largest group</label>
            <input id="capacity" name="capacity" inputMode="numeric" pattern="[0-9]*" maxLength={3} defaultValue={v.capacity} className={field} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={lab} htmlFor="vetting">Vetted or lead</label>
            <select id="vetting" name="vetting" defaultValue={v.vetting} className={field}>
              <option value="vetted_cv">Vetted CV (met or checked)</option>
              <option value="unvetted_lead">Lead, not vetted yet</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="agreed">Agreed to be matched</label>
            <select id="agreed" name="agreed" defaultValue={v.agreed} className={field}>
              <option value="">Not known</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className={legend}>Style and prices</legend>
        <div>
          <label className={lab} htmlFor="teachingStyle">Teaching style</label>
          <textarea id="teachingStyle" name="teachingStyle" rows={2} maxLength={500} defaultValue={v.teachingStyle} className={area} />
        </div>
        <div>
          <label className={lab} htmlFor="suitsNotes">Best suits</label>
          <textarea id="suitsNotes" name="suitsNotes" rows={2} maxLength={500} defaultValue={v.suitsNotes} className={area} />
        </div>
        <div>
          <label className={lab} htmlFor="priceNote">Their prices (their words)</label>
          <textarea id="priceNote" name="priceNote" rows={2} maxLength={500} defaultValue={v.priceNote} className={area} />
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Tags</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {tags.map((t) => (
            <label key={t.id} className="flex min-h-12 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-base has-[:checked]:border-[#0E2141] has-[:checked]:bg-[#0E2141]/5">
              <input type="checkbox" name="tags" value={t.id} defaultChecked={v.tags.includes(t.id)} className="h-5 w-5" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      {!v.id ? (
        <div>
          <label className={lab} htmlFor="note">First private note (optional)</label>
          <textarea id="note" name="note" rows={2} maxLength={2000} className={area} placeholder="Only you can see this" />
        </div>
      ) : null}

      <fieldset className="space-y-2">
        <legend className={legend}>CV file (optional)</legend>
        {uploads ? (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              className="block w-full text-base file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-slate-300 file:bg-white file:px-3 file:font-bold file:text-[#0E2141]"
              onChange={() => setFileError("")}
            />
            <p className="text-sm text-slate-600">PDF, JPEG or PNG, up to 5 MB. Kept private.</p>
            {v.hasFile ? (
              <label className="flex min-h-11 items-center gap-2 text-base">
                <input type="checkbox" name="removeFile" className="h-5 w-5" /> Remove the saved file
              </label>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-slate-600">File uploads aren&apos;t switched on for this version of the site.</p>
        )}
        {fileError ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-base text-red-900">{fileError}</p> : null}
      </fieldset>

      {state?.error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-base text-red-900">{state.error}</p>
      ) : null}
      <button type="submit" disabled={pending || uploading} className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A] disabled:opacity-60 sm:w-auto">
        {uploading ? "Uploading…" : pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}

const chip =
  "flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold has-[:checked]:border-[#0E2141] has-[:checked]:bg-[#0E2141] has-[:checked]:text-white";
const folder = "rounded-xl border border-slate-200 bg-slate-50/60 px-3 sm:px-4";
const folderSummary = "flex min-h-12 cursor-pointer items-center justify-between gap-2 text-base font-extrabold text-[#0E2141]";

/** Stage 5B: two folded groups. Open by default when something is already filled in. */
function DetailGroups({ v }: { v: CvFormValues }) {
  const whoFilled = v.levels.length > 0 || v.ageMin || v.ageMax || v.takesUnder18 || v.accessOk || v.accessNotes || v.governingBody;
  const whereFilled = v.travelMiles || v.months.length > 0 || v.days.length > 0 || v.availNote || v.priceFrom || v.priceTo || v.priceUnit;
  return (
    <div className="space-y-3">
      <input type="hidden" name="hasDetail" value="1" />
      <details className={folder} open={Boolean(whoFilled)}>
        <summary className={folderSummary}>
          <span>Who they take</span>
          <span className="text-xs font-semibold text-slate-600">Optional</span>
        </summary>
        <div className="space-y-4 pb-4">
          <fieldset>
            <legend className={lab}>Levels they coach</legend>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              {LEVELS.map((l) => (
                <label key={l} className={chip}>
                  <input type="checkbox" name="levels" value={l} defaultChecked={v.levels.includes(l)} className="sr-only" />
                  {LEVEL_LABEL[l]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lab} htmlFor="ageMin">Youngest age</label>
              <input id="ageMin" name="ageMin" inputMode="numeric" pattern="[0-9]*" maxLength={3} defaultValue={v.ageMin} className={field} />
            </div>
            <div>
              <label className={lab} htmlFor="ageMax">Oldest age</label>
              <input id="ageMax" name="ageMax" inputMode="numeric" pattern="[0-9]*" maxLength={3} defaultValue={v.ageMax} className={field} />
            </div>
          </div>
          <div>
            <label className={lab} htmlFor="takesUnder18">Takes under-18s</label>
            <select id="takesUnder18" name="takesUnder18" defaultValue={v.takesUnder18} className={field}>
              <option value="">Not asked yet</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Not sure</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="governingBody">Governing body (a name or names, or leave blank)</label>
            <input id="governingBody" name="governingBody" maxLength={200} defaultValue={v.governingBody} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="accessOk">Can they work with medical, disability or access needs?</label>
            <select id="accessOk" name="accessOk" defaultValue={v.accessOk} className={field}>
              <option value="">Not asked yet</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Not sure</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="accessNotes">What they can and can&apos;t do (optional)</label>
            <textarea id="accessNotes" name="accessNotes" rows={2} maxLength={500} defaultValue={v.accessNotes} className={area} />
            <p className="mt-1 text-sm text-slate-600">About the club or coach, not about a student. Please don&apos;t put a student&apos;s health details here.</p>
          </div>
        </div>
      </details>

      <details className={folder} open={Boolean(whereFilled)}>
        <summary className={folderSummary}>
          <span>Where, when and price</span>
          <span className="text-xs font-semibold text-slate-600">Optional</span>
        </summary>
        <div className="space-y-4 pb-4">
          <div>
            <label className={lab} htmlFor="travelMiles">How far they will travel to students (miles)</label>
            <input id="travelMiles" name="travelMiles" inputMode="numeric" pattern="[0-9]*" maxLength={4} defaultValue={v.travelMiles} className={field} />
            <p className="mt-1 text-sm text-slate-600">Put 0 if students always come to their base.</p>
          </div>
          <fieldset>
            <legend className={lab}>Months they are available</legend>
            <div className="grid grid-cols-4 gap-2">
              {MONTH_LABEL.map((m, i) => (
                <label key={m} className={chip}>
                  <input type="checkbox" name="months" value={i + 1} defaultChecked={v.months.includes(i + 1)} className="sr-only" />
                  {m}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className={lab}>Days they are available</legend>
            <div className="grid grid-cols-4 gap-2">
              {DAYS.map((d) => (
                <label key={d} className={chip}>
                  <input type="checkbox" name="days" value={d} defaultChecked={v.days.includes(d)} className="sr-only" />
                  {DAY_LABEL[d]}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className={lab} htmlFor="availNote">Availability note (optional)</label>
            <input id="availNote" name="availNote" maxLength={300} defaultValue={v.availNote} className={field} autoComplete="off" />
          </div>
          <fieldset>
            <legend className={lab}>Their own charge, in pounds</legend>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600" htmlFor="priceFrom">From</label>
                <input id="priceFrom" name="priceFrom" inputMode="decimal" maxLength={10} defaultValue={v.priceFrom} className={field} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600" htmlFor="priceTo">To</label>
                <input id="priceTo" name="priceTo" inputMode="decimal" maxLength={10} defaultValue={v.priceTo} className={field} />
              </div>
            </div>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600" htmlFor="priceUnit">Charged</label>
              <select id="priceUnit" name="priceUnit" defaultValue={v.priceUnit} className={field}>
                <option value="">Not asked yet</option>
                <option value="person">Per person</option>
                <option value="group">Per group</option>
              </select>
            </div>
          </fieldset>
        </div>
      </details>
    </div>
  );
}
