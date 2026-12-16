/**
 * Cards 2 to 7 on the private HQ (Matthew's HQ card plan, 16 Dec 2026:
 * "build the cards and in those cards the sections only. Leave these slots open and empty").
 * Folders are named and left empty, ready for editing later. No content, forms or data.
 * Spellings "Cooperate" and "Taylor Made" are kept as Matthew wrote them.
 * Card 1 stays in src/lib/hq/cards.ts and is not touched.
 */
export type HqEmptyFolder = { n: number; name: string };
export type HqEmptyCard = { n: number; slug: string; title: string; folders: HqEmptyFolder[] };

const f = (names: string[]): HqEmptyFolder[] => names.map((name, i) => ({ n: i + 1, name }));

export const HQ_EMPTY_CARDS: HqEmptyCard[] = [
  { n: 2, slug: "card-2", title: "Card 2 – Bookings", folders: f(["Training", "Cooperate", "Taylor Made", "International"]) },
  { n: 3, slug: "card-3", title: "Card 3 – Shop", folders: f(["Clothing brand", "Affiliate marketing", "Platforms", "Partnerships"]) },
  { n: 4, slug: "card-4", title: "Card 4 – Media", folders: f(["Promotions", "Events", "Scripts", "Network"]) },
  { n: 5, slug: "card-5", title: "Card 5 – Information Centre", folders: f(["Training", "Reviews", "Competitions", "Rescue Teams"]) },
  { n: 6, slug: "card-6", title: "Card 6 – Social Media", folders: f(["YouTube", "Facebook", "Instagram", "Tiktok", "X"]) },
  { n: 7, slug: "card-7", title: "Card 7 – Software", folders: f(["App", "Directory", "International", "Partners"]) },
];

export const findEmptyCard = (slug: string) => HQ_EMPTY_CARDS.find((c) => c.slug === slug);
