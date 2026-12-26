import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hqConfigured, isOwner, requireConfigured } from "@/lib/hq/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

// Only the login page and signed-in pages carry the "ESP HQ" title, so a logged-out 404 shows no HQ wording.
export async function generateMetadata(): Promise<Metadata> {
  return hqConfigured() ? { title: "ESP HQ – Sign in" } : {};
}

// The one HQ page a logged-out visitor can see. If HQ isn't set up, even this returns 404.
export default async function HqLoginPage() {
  requireConfigured();
  if (await isOwner()) redirect("/hq");
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="bg-[#0E2141] px-5 py-5">
          <div className="flex items-center gap-2.5">
            {/* Official ESP logo: white ESP / EXTREME SPORTS PROMOTIONS wordmark on transparent. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/esp-logo-light.png"
              alt="Extreme Sports Promotions"
              width={1307}
              height={361}
              className="block h-auto w-[170px]"
            />
            <span className="rounded border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/90">
              HQ
            </span>
          </div>
          <h1 className="mt-3 text-lg font-semibold tracking-tight text-white">ESP HQ</h1>
        </div>
        <div className="p-5">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
