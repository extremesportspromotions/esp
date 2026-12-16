import Link from "next/link";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import { ENQUIRY_EMAIL } from "@/lib/site";

/** Simple page shown when a student comes back from Stripe Checkout. */
export default function EnquiryNotice({ title, lines }: { title: string; lines: string[] }) {
  return (
    <>
      <TopBar />
      <main id="main" className="flex-1 bg-white">
        <header className="border-b border-[#1A1A1A]/10 bg-[#F7F7F7]">
          <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">Your enquiry</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1A1A1A] sm:text-5xl">{title}</h1>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-6 sm:pb-20">
          {lines.map((line) => (
            <p key={line} className="mt-4 text-base leading-relaxed text-[#1A1A1A]/75">
              {line}
            </p>
          ))}
          <p className="mt-4 text-base leading-relaxed text-[#1A1A1A]/75">
            Any questions, email{" "}
            <a href={`mailto:${ENQUIRY_EMAIL}`} className="font-semibold text-accent underline-offset-2 hover:underline">
              {ENQUIRY_EMAIL}
            </a>
            .
          </p>
          <p className="mt-12 border-t border-[#1A1A1A]/10 pt-6 text-sm text-[#1A1A1A]/55">
            <Link href="/" className="font-semibold text-accent underline-offset-2 hover:underline">
              Back to the homepage
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
