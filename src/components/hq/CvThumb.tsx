"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Gallery thumbnail for one CV document, drawn in this browser. Nothing is stored anywhere.
 * - It only starts when the card scrolls near the screen, so a long gallery doesn't fetch everything at once.
 * - The file comes through the signed-in route /hq/cv-bank/<id>/file?p=1 (the same private check as opening it).
 * - PDFs: the first page is drawn onto a canvas with pdf.js (loaded only now, never on the public site).
 *   Two at a time, to keep a phone responsive. Images: the browser shows the image itself.
 * - If anything goes wrong the card shows a plain "Preview not available" panel.
 */
let active = 0;
const waiting: (() => void)[] = [];
const MAX_AT_ONCE = 2;
function slot(): Promise<() => void> {
  return new Promise((resolve) => {
    const go = () => {
      active += 1;
      resolve(() => {
        active -= 1;
        waiting.shift()?.();
      });
    };
    if (active < MAX_AT_ONCE) go();
    else waiting.push(go);
  });
}

export default function CvThumb({ id, type, label }: { id: string; type: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "failed">("idle");
  const src = `/hq/cv-bank/${id}/file?p=1`;
  const isPdf = type === "application/pdf";

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || !isPdf) return;
    let cancelled = false;
    let release: (() => void) | null = null;
    (async () => {
      setState("loading");
      try {
        release = await slot();
        if (cancelled) return;
        const res = await fetch(src, { credentials: "same-origin", cache: "no-store" });
        if (!res.ok) throw new Error("fetch");
        const data = new Uint8Array(await res.arrayBuffer());
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const task = pdfjs.getDocument({ data, disableAutoFetch: true });
        try {
          const doc = await task.promise;
          const page = await doc.getPage(1);
          const c = canvas.current;
          if (!c || cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const target = 320 * Math.min(window.devicePixelRatio || 1, 2); // pixels across; enough for a card
          const viewport = page.getViewport({ scale: target / base.width });
          c.width = Math.floor(viewport.width);
          c.height = Math.floor(viewport.height);
          await page.render({ canvas: c, viewport }).promise;
          if (!cancelled) setState("done");
        } finally {
          await task.destroy();
        }
      } catch {
        if (!cancelled) setState("failed");
      } finally {
        release?.();
      }
    })();
    return () => {
      cancelled = true;
      release?.();
    };
  }, [near, isPdf, src]);

  return (
    <div ref={box} className="relative aspect-[3/4] w-full overflow-hidden rounded-t-xl bg-slate-100">
      {isPdf ? (
        <canvas ref={canvas} aria-label={label} role="img" className={`h-full w-full object-contain object-top ${state === "done" ? "" : "invisible"}`} />
      ) : near && state !== "failed" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={label}
          loading="lazy"
          decoding="async"
          onLoad={() => setState("done")}
          onError={() => setState("failed")}
          className={`h-full w-full object-cover object-top ${state === "done" ? "" : "invisible"}`}
        />
      ) : null}
      {state !== "done" ? (
        <div className="absolute inset-0 flex items-center justify-center px-3 text-center text-xs font-semibold text-slate-500">
          {state === "failed" ? "Preview not available" : <span className="animate-pulse">Loading preview…</span>}
        </div>
      ) : null}
    </div>
  );
}
