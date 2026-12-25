import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import HashRedirect from "@/components/HashRedirect";
import ThirdPartyScripts from "@/components/ThirdPartyScripts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0E2141",
};

export const metadata: Metadata = {
  appleWebApp: { title: "ESP", capable: true },
  metadataBase: new URL(SITE_URL),
  title: "Extreme Sports Promotions | Get trained by a pro",
  description:
    "All 130 extreme sports guides are free to read, with no sign-up or paywall. Our £19.99 per person match fee covers coach matching, vetting and organising qualifications or group trips, with a full 14-day refund if we do not match you.",
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Extreme Sports Promotions",
    description:
      "All 130 extreme sports guides are free to read, with no sign-up or paywall. Our £19.99 per person match fee covers coach matching, vetting and organising qualifications or group trips, with a full 14-day refund if we do not match you.",
    type: "website",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "ESP Extreme Sports Promotions logo" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-foreground">
        <HashRedirect />
        {children}
        <ThirdPartyScripts />
      </body>
    </html>
  );
}
