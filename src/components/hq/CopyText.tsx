"use client";

import { useState } from "react";

/** Copies the text it is given. Logs nothing and calls no server action. */
export default function CopyText({ text, label = "Copy contact", className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState<"" | "ok" | "fail">("");
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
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
    setTimeout(() => setDone(""), 2500);
  }
  return (
    <button type="button" onClick={copy} className={className} aria-live="polite">
      {done === "ok" ? "Copied" : done === "fail" ? "Couldn't copy" : label}
    </button>
  );
}
