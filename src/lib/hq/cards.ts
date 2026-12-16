/**
 * The cards on the HQ home page. Card 1 is the only entry. Later cards (media, networking, Devonshire)
 * are added here as new entries, so Card 1 is never touched again.
 */
export type HqSection = { id: string; label: string; short: string; empty: string; stage: string };
export type HqCard = { id: string; title: string; sections: HqSection[] };

export const HQ_CARDS: HqCard[] = [
  {
    id: "card-1",
    title: "Card 1 – Bookings & Matching",
    sections: [
      {
        id: "s1-inbox",
        label: "Booking Inbox",
        short: "Inbox",
        empty: "No bookings yet. Every enquiry and Book now booking will land here from go-live onwards.",
        stage: "Live",
      },
      {
        id: "s2-cv-bank",
        label: "CV Bank",
        short: "CV Bank",
        empty: "Empty on purpose. Only clubs and coaches you add yourself will appear here.",
        stage: "Live",
      },
      {
        id: "s3-organiser",
        label: "Organiser",
        short: "Organiser",
        empty: "Pick a booking, find a club, fill the match form and copy the introduction email. Nothing is sent from here.",
        stage: "Live",
      },
      {
        // The same UK club finder as /hq/find-a-club, shown on Card 1 itself behind the HQ sign-in
        // (Matthew, 16 Dec 2026: "add our map to HQ Card 1 ... saved on the hq page itself").
        id: "s4-map",
        label: "Find a club",
        short: "Map",
        empty: "",
        stage: "Live",
      },
    ],
  },
];
