import Link from "next/link";
import { FooterLaunchSignup } from "./SiteForms";
export default function Footer({ corporate = true }: { corporate?: boolean } = {}) {
  return (
    <footer className={corporate ? "border-t border-[#1A1A1A]/10 bg-[#F7F7F7]" : "border-t border-[#1A1A1A]/10 bg-[#FFFFFF]"}>
      <div className={`mx-auto flex max-w-[90rem] flex-col gap-5 px-5 py-10 sm:py-12 ${corporate ? "text-sm text-[#1A1A1A]/65" : "text-sm text-[#1A1A1A]/50"} sm:px-6`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Extreme Sports Promotions. All rights
            reserved.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-4">
            <Link
              href="/about"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              About
            </Link>
            <Link
              href="/guides"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Guides
            </Link>
            <Link
              href="/find-a-coach#find-a-club"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Find a club
            </Link>
            <Link
              href="/find-a-coach#how-it-works"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              How it works
            </Link>
            <Link
              href="/find-a-coach#enquire"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Enquire
            </Link>
            <Link
              href="/privacy"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Terms
            </Link>
            <Link
              href="/refunds"
              className={corporate ? "hover:text-[#0E2141] hover:underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}
            >
              Refunds
            </Link>
          </nav>
        </div>
        <FooterLaunchSignup />
        <p>
          We don&apos;t use advertising or tracking cookies on this site. See our{" "}
          <Link href="/privacy" className={corporate ? "underline-offset-2 hover:text-[#0E2141] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]" : "hover:text-accent underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"}>privacy notice</Link>{" "}
          for cookies on payment or affiliate pages.
        </p>
      </div>
    </footer>
  );
}
