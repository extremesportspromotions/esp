import Link from "next/link";
import { logoutAction } from "@/app/hq/actions";

/**
 * HQ header in the live corporate website style (26 Dec 2026): the same solid ESP navy bar and
 * official white ESP wordmark as the public TopBar, with a small "HQ" badge.
 * Phone: logo and HQ badge on the first row, the four links on a second row. Wider screens: one row.
 */
export default function HqHeader() {
  const link =
    "flex min-h-11 items-center justify-center whitespace-nowrap rounded-md px-2 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3";
  return (
    <header className="border-b border-white/10 bg-[#0E2141] text-white">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <Link href="/hq" aria-label="ESP HQ home" className="flex min-h-11 items-center gap-2.5 self-start">
          {/* Official ESP logo: white ESP / EXTREME SPORTS PROMOTIONS wordmark on transparent. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/esp-logo-light.png"
            alt="Extreme Sports Promotions"
            width={1307}
            height={361}
            className="block h-auto w-[150px] sm:w-[190px]"
          />
          <span className="rounded border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/90">
            HQ
          </span>
        </Link>
        <nav aria-label="HQ" className="flex items-center justify-between gap-1 sm:justify-end sm:gap-2">
          {/* Plain link to the public home page, same tab. The HQ session cookie is untouched, so /hq is still signed in on return. */}
          <Link href="/" prefetch={false} className={link}>
            Website
          </Link>
          <Link href="/hq/find-a-club" className={link}>
            Find a club
          </Link>
          <Link href="/hq/activity" className={link}>
            Activity
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex min-h-11 items-center justify-center whitespace-nowrap rounded-md border border-white/25 bg-white/5 px-3 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Log out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
