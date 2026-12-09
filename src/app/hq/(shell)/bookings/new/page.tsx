import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_SPORTS } from "@/lib/hq/bookings";
import { MATCH_FEE_PRICES } from "@/lib/matchFees";
import { pounds } from "@/lib/hq/format";
import AddBookingForm from "./AddBookingForm";

export const dynamic = "force-dynamic";
// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "Add booking – ESP HQ" } : {};
}

export default async function NewBooking() {
  await requireOwner();
  if (!dbConfigured()) notFound();
  const fees = Object.entries(MATCH_FEE_PRICES).map(([id, f]) => ({ id, label: `${f.name} – ${pounds(f.pence)}`.replace(" (£99) – £99", " – £99").replace(" (£99), ", ", ") }));
  return (
    <div className="space-y-4">
      <Link href="/hq#s1-inbox" className="inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline">
        ← Back to the inbox
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-xl font-extrabold text-[#0E2141]">Add a booking by hand</h1>
        <p className="mt-1 text-base text-slate-600">For phone calls or older enquiries. Nothing is sent to the customer.</p>
        <div className="mt-4">
          <AddBookingForm sports={HQ_SPORTS} fees={fees} />
        </div>
      </div>
    </div>
  );
}
