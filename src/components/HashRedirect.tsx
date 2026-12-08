"use client";

import { useEffect } from "react";

// Old links such as /#enquire, /#find-a-club and /#how-it-works pointed at sections that now live on /find-a-coach.
// A server redirect can't see the part after the #, so the browser sends those visitors on here.
const MOVED = new Set(["enquire", "find-a-club", "how-it-works", "map"]);

export default function HashRedirect() {
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (MOVED.has(hash)) {
      window.location.replace(`/find-a-coach${window.location.search}#${hash}`);
    }
  }, []);
  return null;
}
