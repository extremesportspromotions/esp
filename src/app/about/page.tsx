import type { Metadata } from "next";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "About ESP and our approach | Extreme Sports Promotions",
  description: "Who runs Extreme Sports Promotions, why we only work with qualified coaches, and how we check every coach before we introduce you.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex-1 bg-white">
        <header className="border-b border-[#1A1A1A]/10 bg-[#F7F7F7]">
          <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">About ESP</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1A1A1A] sm:text-5xl">Our approach</h1>
          <p data-qualified className="mt-4 text-lg font-semibold text-[#1A1A1A]">Qualified coaches only.</p>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-5 pb-16 pt-2 sm:px-6 sm:pb-20">
          <div className="guide-prose prose mt-8">
            <h2>Who runs ESP</h2>
            <p style={{ fontSize: "1em", lineHeight: "inherit", color: "inherit" }}>
              Extreme Sports Promotions is run by Matthew Thornton. ESP matches people across the UK with qualified coaches in 16 extreme sports, from skydiving and paragliding to surfing and scuba diving.
            </p>
            <h2>Qualified coaches only</h2>
            <p>We only introduce you to coaches who hold the right qualifications for their sport. If a coach doesn&apos;t meet that standard, we don&apos;t put them forward.</p>
            <h2>How we check every coach</h2>
            <p>Before we introduce you, we do the checks for you:</p>
            <ul>
              <li>their coaching qualifications for the sport;</li>
              <li>their insurance;</li>
              <li>their references.</li>
            </ul>
            <p>That checking, along with researching coaches near you, matching you and making the introduction, is what the match fee pays for. Full refund if we can&apos;t match you within 14 days.</p>
            <h2>Safety first</h2>
            <p>Extreme sports carry real risks, so we put safety first. We match you to a coach who fits your sport, level and goals, and we pass on any health details you choose to share so they can train you safely. Under-18s need a parent or guardian&apos;s consent.</p>
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/find-a-coach#enquire" className="inline-flex h-12 items-center justify-center rounded-lg bg-[#0E2141] px-7 text-[15px] font-semibold text-white hover:bg-[#1B3A6B]">Get matched with a coach</Link>
            <Link href="/find-a-coach#find-a-club" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#1A1A1A]/20 bg-white px-7 text-[15px] font-semibold text-[#1A1A1A] hover:border-[#1A1A1A]/40">Find a club near me</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
