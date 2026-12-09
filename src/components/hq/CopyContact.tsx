"use client";

import { useState } from "react";
import { logContactCopiedAction } from "@/app/hq/(shell)/cv-bank/actions";

/** Copies name, email and phone. Only the fact that it was copied is logged, never the contact. */
export default function CopyContact({ id, text, className }: { id: string; text: string; className?: string }) {
  const [done, setDone] = useState<"" | "ok" | "fail">("");
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Older Android browsers: fall back to a hidden text box.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    setDone(ok ? "ok" : "fail");
    if (ok) void logContactCopiedAction(id).catch(() => {});
    setTimeout(() => setDone(""), 2500);
  }
  return (
    <button type="button" onClick={copy} className={className} aria-live="polite">
      {done === "ok" ? "Copied" : done === "fail" ? "Couldn't copy" : "Copy contact"}
    </button>
  );
}
