import { requireOwner } from "@/lib/hq/auth";
import ClubsMapSection from "@/components/ClubsMapSection";

export const dynamic = "force-dynamic";

// "Find a club" in HQ (Matthew, 16 Dec 2026: "move the map to HQ and off the home page").
// The same UK club finder as on /find-a-coach, unchanged. Signed out = plain 404, like every HQ page.
export default async function HqFindAClub() {
  await requireOwner();
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
      <ClubsMapSection />
    </div>
  );
}
