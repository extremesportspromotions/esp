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
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-[#0E2141] px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A96A]/80">Private</p>
          <h1 className="text-2xl font-extrabold tracking-wide text-[#C9A96A]">ESP HQ</h1>
        </div>
        <div className="p-5">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
