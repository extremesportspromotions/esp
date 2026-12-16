import type { Metadata } from "next";
import Link from "next/link";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return (await isOwner()) ? { title: "ESP HQ" } : {};
}

// Everything signed-in shares this header. Each page ALSO calls requireOwner() itself.
export default async function HqShellLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <>
      <header className="bg-[#0E2141] text-[#C9A96A]">
        <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between gap-3 px-4 py-3">
          <Link href="/hq" className="flex min-h-11 items-center text-lg font-extrabold tracking-wide">
            ESP HQ
          </Link>
          <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
            {/* Plain link to the public home page, same tab. The HQ session cookie is untouched, so /hq is still signed in on return. */}
            <Link href="/" prefetch={false} className="flex min-h-11 items-center rounded-lg px-2.5 hover:bg-white/10 sm:px-3">
              Website
            </Link>
            <Link href="/hq/find-a-club" className="flex min-h-11 items-center rounded-lg px-2.5 hover:bg-white/10 sm:px-3">
              Find a club
            </Link>
            <Link href="/hq/activity" className="flex min-h-11 items-center rounded-lg px-2.5 hover:bg-white/10 sm:px-3">
              Activity
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="min-h-11 rounded-lg border border-[#C9A96A]/60 px-3 hover:bg-white/10">
                Log out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-5">{children}</div>
    </>
  );
}
