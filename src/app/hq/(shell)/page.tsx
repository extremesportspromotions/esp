import type { Metadata } from "next";
import { dbConfigured } from "@/lib/db";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { unseenCount } from "@/lib/hq/bookings";
import HqCardsOverview from "@/components/hq/HqCardsOverview";
import type { InboxParams } from "@/components/hq/BookingInbox";
import type { CvParams } from "@/components/hq/CvBank";

export const dynamic = "force-dynamic";

// The tab shows "(3) ESP HQ" while 3 bookings are still unopened.
export async function generateMetadata(): Promise<Metadata> {
  if (!(await isOwner())) return {};
  let n = 0;
  if (dbConfigured()) n = await unseenCount().catch(() => 0);
  return { title: n > 0 ? `(${n}) ESP HQ` : "ESP HQ" };
}

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

export default async function HqHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  const sp = await searchParams;
  const inboxParams: InboxParams = {
    f: first(sp.f),
    q: first(sp.q),
    sport: first(sp.sport),
    paid: first(sp.paid),
  };
  const cvKeys = [
    "cq",
    "csport",
    "cloc",
    "ctags",
    "cvet",
    "ckind",
    "cdue",
    "cnear",
    "cmiles",
    "csort",
    "cgroup",
    "cv",
  ] as const;
  const cvParams: CvParams = Object.fromEntries(
    cvKeys.map((k) => [k, first(sp[k])]),
  );
  // Links back to a Card 1 section carry its filters or a result flag in the query, e.g. /hq?cv=deleted#s2-cv-bank.
  // Open Card 1 straight away for those, so the section they point to is visible.
  const card1Open = Object.values(sp).some((v) => v !== undefined);
  return <HqCardsOverview inboxParams={inboxParams} cvParams={cvParams} card1Open={card1Open} />;
}
