import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { TAGS, TAG_LABEL, cvDetailAvailable, getCv, isoDay } from "@/lib/hq/cvbank";
import { detailFromRow, penceToField } from "@/lib/hq/cvDetailShared";
import { cvUploadsEnabled } from "@/lib/hq/cvFiles";
import CvForm from "../../CvForm";
import { editCvAction } from "../../actions";

export const dynamic = "force-dynamic";
// No names in the tab title or the address bar.
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Edit CV – ESP HQ" } : {};
}

export default async function EditCv({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const { id } = await params;
  const r = await getCv(id);
  if (!r) notFound();
  const detailEnabled = await cvDetailAvailable();
  const d = detailFromRow(r);
  return (
    <div className="space-y-4">
      <Link href={`/hq/cv-bank/${r.id}`} className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the CV
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h1 className="break-words text-xl font-extrabold text-[#0E2141]">Edit {r.name}</h1>
        <div className="mt-4">
          <CvForm
            action={editCvAction}
            sports={HQ_SPORTS}
            tags={TAGS.map((t) => ({ id: t, label: TAG_LABEL[t] }))}
            initial={{
              id: r.id,
              kind: r.kind,
              name: r.name,
              contactPerson: r.contact_person,
              sportIds: r.sport_ids,
              town: r.town,
              region: r.region,
              postcode: r.postcode,
              email: r.email,
              phone: r.phone,
              website: r.website,
              qualifications: r.qualifications,
              insurance: r.insurance_status,
              insuranceExpiry: r.insurance_expiry ? isoDay(r.insurance_expiry) : "",
              capacity: r.group_capacity ? String(r.group_capacity) : "",
              priceNote: r.price_note,
              teachingStyle: r.teaching_style,
              suitsNotes: r.suits_notes,
              tags: r.tags,
              vetting: r.vetting,
              agreed: r.agreed_to_matching == null ? "" : r.agreed_to_matching ? "yes" : "no",
              hasFile: !!r.cv_file_path,
              levels: d.levels,
              ageMin: d.ageMin == null ? "" : String(d.ageMin),
              ageMax: d.ageMax == null ? "" : String(d.ageMax),
              takesUnder18: d.takesUnder18,
              travelMiles: d.travelMiles == null ? "" : String(d.travelMiles),
              months: d.months,
              days: d.days,
              availNote: d.availNote,
              priceFrom: penceToField(d.priceFromPence),
              priceTo: penceToField(d.priceToPence),
              priceUnit: d.priceUnit,
              governingBody: d.governingBody,
              accessOk: d.accessOk,
              accessNotes: d.accessNotes,
            }}
            uploads={cvUploadsEnabled()}
            submitLabel="Save changes"
            detailEnabled={detailEnabled}
          />
        </div>
      </div>
    </div>
  );
}
