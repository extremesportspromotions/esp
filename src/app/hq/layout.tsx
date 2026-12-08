import type { Metadata, Viewport } from "next";

// Every HQ page: never indexed, never archived. (The X-Robots-Tag header is set in next.config.ts too.)
export const metadata: Metadata = {
  robots: { index: false, follow: false, noarchive: true, nocache: true, nosnippet: true, noimageindex: true },
};

export const viewport: Viewport = { themeColor: "#0E2141" };

export default function HqRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen flex-1 flex-col bg-[#EEF1F5] text-slate-900">{children}</div>;
}
