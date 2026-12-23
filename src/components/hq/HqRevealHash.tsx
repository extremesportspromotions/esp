"use client";

import { useEffect } from "react";

/**
 * Opens the closed <details> a link points to (and any closed <details> around it), then scrolls to it.
 * Used so the HQ cards and folders can start closed (Matthew, 23 Dec 2026: "put the folders inside the cards,
 * so as I scroll i can only see the folders of the card i click") while every existing link such as
 * /hq#s1-inbox or /hq?cv=deleted#s2-cv-bank still lands on its open section. Renders nothing.
 */
function revealHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  let node: HTMLElement | null = target;
  while (node) {
    if (node instanceof HTMLDetailsElement) node.open = true;
    node = node.parentElement;
  }
  requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
}

export default function HqRevealHash() {
  useEffect(() => {
    revealHash();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      // Same-page link: the browser may not change the hash if it is already set, so open the target directly.
      window.setTimeout(() => {
        const id = decodeURIComponent(url.hash.slice(1));
        const target = document.getElementById(id);
        if (!target) return;
        let node: HTMLElement | null = target;
        while (node) {
          if (node instanceof HTMLDetailsElement) node.open = true;
          node = node.parentElement;
        }
      }, 0);
    };
    window.addEventListener("hashchange", revealHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", revealHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
