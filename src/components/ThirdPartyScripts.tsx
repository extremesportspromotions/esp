"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

// The Chatling chat widget loads on every public page exactly as before. It is left out of the private
// HQ area so no third-party script runs next to private data.
export default function ThirdPartyScripts() {
  const path = usePathname();
  if (path === "/hq" || path?.startsWith("/hq/")) return null;
  return (
    <>
      <Script id="chtl-config" strategy="afterInteractive">
        {`window.chtlConfig = { chatbotId: "1618675385" }`}
      </Script>
      <Script
        id="chtl-script"
        src="https://chatling.ai/js/embed.js"
        strategy="afterInteractive"
        data-id="1618675385"
      />
    </>
  );
}
