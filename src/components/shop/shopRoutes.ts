import type { TabId } from "./products";

/** Canonical path for a shop catalogue. Accessories is the public name for the equipment section. */
export function sectionPath(tab: TabId): string {
  return tab === "equipment" ? "/shop/accessories" : `/shop/${tab}`;
}

export const PAGE_TITLE: Record<TabId, string> = {
  mens: "Men's",
  womens: "Women's",
  equipment: "Accessories",
};

/** Path segments that open a catalogue. Older names and aliases now permanently redirect (next.config.ts). */
export const SECTION_PARAMS: Record<string, { tab: TabId; sub: string | null; anchor?: string }> = {
  mens: { tab: "mens", sub: null },
  womens: { tab: "womens", sub: null },
  accessories: { tab: "equipment", sub: null },
};

export function parseSectionParam(section: string) {
  return SECTION_PARAMS[section.toLowerCase()] ?? null;
}

export const SECTION_STATIC_PARAMS = Object.keys(SECTION_PARAMS).map((section) => ({ section }));
