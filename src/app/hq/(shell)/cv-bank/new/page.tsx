import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { TAGS, TAG_LABEL, cvDetailAvailable } from "@/lib/hq/cvbank";
import { cvUploadsEnabled } from "@/lib/hq/cvFiles";
import CvForm, { EMPTY_CV } from "../CvForm";
import { addCvAction } from "../actions";

export const dynamic = "force-dynamic";
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Add a CV – ESP HQ" } : {};
}

export default async function NewCv() {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const detailEnabled = await cvDetailAvailable();
  return (
    <div className="space-y-4">
      <Link href="/hq#s2-cv-bank" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the CV Bank
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-xl font-extrabold text-[#0E2141]">Add a club or coach</h1>
        <p className="mt-1 text-base text-slate-600">Only you can see this. Nothing is sent to them.</p>
        <div className="mt-4">
          <CvForm
            action={addCvAction}
            sports={HQ_SPORTS}
            tags={TAGS.map((t) => ({ id: t, label: TAG_LABEL[t] }))}
            initial={EMPTY_CV}
            uploads={cvUploadsEnabled()}
            submitLabel="Save to CV Bank"
            detailEnabled={detailEnabled}
          />
        </div>
      </div>
    </div>
  );
}
