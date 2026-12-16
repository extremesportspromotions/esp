"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FacebookIcon, TikTokIcon, XIcon, YouTubeIcon } from "./SocialIcons";
// When Matthew sends a real Instagram link, add it from SocialIcons.
// Do not invent handles.

const socials = [
  {
    name: "X",
    href: "https://x.com/ExtremeSpowke",
    Icon: XIcon,
  },
  {
    name: "Facebook",
    // Resolved from share link https://www.facebook.com/share/1HNKKCfu5x/
    href: "https://www.facebook.com/people/Extreme-Sports-Promotions/61594253231487/",
    Icon: FacebookIcon,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@esp8852",
    Icon: TikTokIcon,
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@extremesportspromotions",
    Icon: YouTubeIcon,
  },
] as const;

// Absolute paths (/find-a-coach#…) so the links also work from sub-pages such as /guides.
const pageLinks = [
  { label: "Bookings", href: "/", key: "bookings" },
  // "Enquire" opens the enquiry form on the Find a coach page (/find-a-coach).
  { label: "Enquire", href: "/find-a-coach#enquire", key: "enquire" },
  { label: "Guides", href: "/guides", key: "guides" },
  { label: "Shop", href: "/shop", key: "shop" },
  { label: "Promotions", href: "/promotions", key: "promotions" },
] as const;

type TopBarProps = {
  /** Highlights the current section in the nav */
  active?: (typeof pageLinks)[number]["key"];
  /** Corporate restyle (preview): plain sans wordmark, square menu button, white menu text. Logo unchanged. */
  corporate?: boolean;
};

const linkBase =
  "shrink-0 whitespace-nowrap rounded-full py-1.5 transition tracking-wide hover:bg-white/10 hover:text-[#E3CD98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96A]";

function NavLinks({
  active,
  onNavigate,
  stacked,
  corporate,
}: TopBarProps & { onNavigate?: () => void; stacked?: boolean }) {
  const base = corporate
    ? "shrink-0 whitespace-nowrap rounded-md py-1.5 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    : linkBase;
  const activeCls = corporate ? "bg-white/10 font-semibold text-white" : "bg-white/10 font-semibold text-[#E3CD98]";
  return (
    <>
      {pageLinks.map(({ label, href, key }) => {
        const isActive = active === key;
        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={
              stacked
                ? `${base} block w-full px-4 py-3 text-base ${
                    isActive ? activeCls : corporate ? "text-white/90" : "text-[#F6EFE3]/90"
                  }`
                : `${base} px-2 text-xs xl:px-2.5 xl:text-sm ${
                    isActive ? activeCls : corporate ? "text-white/90" : "text-[#F6EFE3]/85"
                  }`
            }
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}

function SocialLinks({ compact, corporate }: { compact?: boolean; corporate?: boolean }) {
  return (
    <nav aria-label="Social media" className="flex items-center gap-0.5 sm:gap-1">
      {socials.map(({ name, href, Icon }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          className={`inline-flex items-center justify-center ${corporate ? "rounded-md text-white/85 hover:text-white focus-visible:outline-white" : "rounded-full text-[#F6EFE3]/80 hover:text-[#E3CD98] focus-visible:outline-[#C9A96A]"} transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            compact ? "h-8 w-8" : "h-9 w-9"
          }`}
        >
          <Icon />
        </a>
      ))}
    </nav>
  );
}

/**
 * Solid navy top bar with the stag ESP mark (public/brand/stag-navy.jpg).
 * Phone and computer: hamburger opens a stacked panel of every primary link.
 * Social icons stay in the top row beside the hamburger, so the bar is one tidy row.
 */
export default function TopBar({ active, corporate }: TopBarProps = {}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || buttonRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    // Defer so the opening click does not immediately close the panel.
    const timer = window.setTimeout(() => {
      document.addEventListener("mousedown", onPointer);
      document.addEventListener("touchstart", onPointer);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
    };
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b bg-[#0E2141] ${corporate ? "border-white/10 text-white" : "border-[#C9A96A]/25 text-[#F6EFE3]"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="Extreme Sports Promotions home"
          className={`flex min-w-0 shrink-0 items-center gap-2.5 focus-visible:outline focus-visible:outline-2 ${corporate ? "focus-visible:outline-white" : "focus-visible:outline-[#C9A96A]"}`}
        >
          <Image
            src="/brand/stag-navy.jpg"
            alt=""
            width={34}
            height={45}
            priority
            className="h-11 w-auto"
          />
          <span className="flex flex-col leading-none">
            <span className={corporate ? "text-[1.45rem] font-bold tracking-[0.04em] text-white sm:text-[1.55rem]" : "font-serif text-[1.7rem] font-semibold tracking-[0.08em] text-[#C9A96A]"}>
              ESP
            </span>
            <span className={corporate ? "mt-1 border-t border-white/30 pt-1 text-[10px] font-semibold leading-[1.2] tracking-[0.14em] text-white/85 sm:text-[11px] sm:tracking-[0.16em]" : "mt-1 border-t border-[#C9A96A]/40 pt-1 text-[10px] font-medium leading-[1.2] tracking-[0.14em] text-[#E6E1D6] sm:text-[11px] sm:tracking-[0.16em]"}>
              EXTREME SPORTS
              <br className="sm:hidden" /> PROMOTIONS
            </span>
          </span>
        </Link>

        {/* Desktop primary links — own flex region so socials never sit on top */}
        <nav
          aria-label="Primary"
          className="hidden"
        >
          <NavLinks active={active} corporate={corporate} />
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Socials stay in the top row, next to the hamburger, on phone and computer */}
          <div>
            <SocialLinks compact corporate={corporate} />
          </div>
          <button
            ref={buttonRef}
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${corporate ? "rounded-md text-white focus-visible:outline-white" : "rounded-full text-[#F6EFE3] focus-visible:outline-[#C9A96A]"}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Second social row removed: socials now sit in the top row on every screen */}

      {/* Phone menu panel */}
      {open && (
        <nav
          ref={panelRef}
          id={panelId}
          aria-label="Primary (mobile)"
          className={`border-t bg-[#0E2141] ${corporate ? "border-white/10" : "border-[#C9A96A]/25"}`}
        >
          <div className="mx-auto flex max-w-7xl flex-col px-2 py-2">
            <NavLinks active={active} stacked onNavigate={close} corporate={corporate} />
          </div>
        </nav>
      )}
    </header>
  );
}
