"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";

// Absolute paths so the links also work from sub-pages such as /guides.
const pageLinks = [
  { label: "Bookings", href: "/", key: "bookings" },
  { label: "Guides", href: "/guides", key: "guides" },
  { label: "Shop", href: "/shop", key: "shop" },
  { label: "Promotions", href: "/promotions", key: "promotions" },
] as const;

type TopBarProps = {
  /** Highlights the current section in the nav */
  active?: (typeof pageLinks)[number]["key"];
  /** Corporate restyle: plain sans wordmark, square menu button, white menu text. */
  corporate?: boolean;
};

const linkBase =
  "shrink-0 whitespace-nowrap rounded-full py-1.5 transition tracking-wide hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function NavLinks({
  active,
  onNavigate,
  stacked,
  corporate,
}: TopBarProps & { onNavigate?: () => void; stacked?: boolean }) {
  const base = corporate
    ? "shrink-0 whitespace-nowrap rounded-md py-1.5 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    : linkBase;
  const activeCls = corporate ? "bg-white/10 font-semibold text-white" : "bg-white/10 font-semibold text-[#FFFFFF]";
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
                    isActive ? activeCls : corporate ? "text-white/90" : "text-[#FFFFFF]/90"
                  }`
                : `${base} px-2 text-xs xl:px-2.5 xl:text-sm ${
                    isActive ? activeCls : corporate ? "text-white/90" : "text-[#FFFFFF]/85"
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

/**
 * Solid navy top bar with the official ESP / EXTREME SPORTS PROMOTIONS logo.
 * Phone and computer: hamburger opens a stacked panel of every primary link.
 * Social media links removed (Matthew, 22 Dec 2026).
 */
export default function TopBar({ active, corporate = true }: TopBarProps = {}) {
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
    <header className={`sticky top-0 z-50 border-b bg-[#0E2141] ${corporate ? "border-white/10 text-white" : "border-[#1A1A1A]/15 text-[#FFFFFF]"}`}>
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="Extreme Sports Promotions home"
          className="flex min-w-0 shrink-0 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          {/* Official ESP logo (Matthew, 24 Dec 2026): white ESP / EXTREME SPORTS PROMOTIONS wordmark on transparent. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/esp-logo-light.png"
            alt="Extreme Sports Promotions"
            width={1307}
            height={361}
            className="block h-auto w-[180px] sm:w-[230px]"
          />
        </Link>

        <nav aria-label="Primary" className="hidden">
          <NavLinks active={active} corporate={corporate} />
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            ref={buttonRef}
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${corporate ? "rounded-md text-white focus-visible:outline-white" : "rounded-full text-[#FFFFFF] focus-visible:outline-white"}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          ref={panelRef}
          id={panelId}
          aria-label="Primary (mobile)"
          className={`border-t bg-[#0E2141] ${corporate ? "border-white/10" : "border-[#1A1A1A]/15"}`}
        >
          <div className="mx-auto flex max-w-[90rem] flex-col px-2 py-2">
            <NavLinks active={active} stacked onNavigate={close} corporate={corporate} />
          </div>
        </nav>
      )}
    </header>
  );
}
