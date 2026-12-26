import type { Metadata } from "next";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import HqHeader from "@/components/hq/HqHeader";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "ESP HQ" } : {};
}

// Everything signed-in shares this header. Each page ALSO calls requireOwner() itself.
export default async function HqShellLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <>
      <HqHeader />
      <div className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-5">{children}</div>
    </>
  );
}
