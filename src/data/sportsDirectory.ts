/**
 * Sports Directory cards for the homepage.
 * Titles and descriptions are the wording from Matthew's brief (sports-directory-brief.pdf), in the PDF's own order.
 * BMX (card 7 in the PDF) is left out for now. `id` is the sport id the enquiry form already understands.
 * Images are the existing site images (the /sports/ folder where there is one).
 */
export type DirectoryCard = {
  id: string;
  title: string;
  description: string;
  image: string;
  /** CSS object-position to keep the action in frame */
  position?: string;
};

export const directoryIntro = {
  heading: "We’ve turned group bookings into a clear directory of ready-to-book adventures.",
  body: "Pick your sport, see the package, pay the booking fee, and we take it from there. You still get the same service — a unique adventure built around your group, with a qualified coach — just faster and easier to book.",
};

export const directoryCards: DirectoryCard[] = [
  {
    id: "skydiving",
    title: "Skydiving",
    description:
      "Jump out of a plane or fly in a wind tunnel with your group. We match you with a British Skydiving centre and sort the whole day so you can just show up and enjoy it.",
    image: "https://images.unsplash.com/photo-1474623809196-26c1d33457cc?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "base-jumping",
    title: "BASE Jumping",
    description:
      "For experienced jumpers ready for the next step. We organise a structured session or progression path with the right coach.",
    image: "/sports/base-jumping.jpg",
    position: "62% 36%",
  },
  {
    id: "snowboarding",
    title: "Snowboarding & Skiing",
    description:
      "Ride real snow or indoor slopes with your group. We find the right centre or instructor and set up a day you’ll all remember.",
    image: "/sports/snowboarding.jpg",
    position: "48% 55%",
  },
  {
    id: "motocross",
    title: "Motocross",
    description:
      "Get on the track with proper coaching. We match you with an ACU-affiliated club so your group can ride safely and have a proper day out.",
    image: "https://images.unsplash.com/photo-1517258307935-9764dad5d7de?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "hang-gliding",
    title: "Hang Gliding",
    description:
      "Take to the sky on a tandem or training flight. We organise everything with a BHPA school so you can focus on the view.",
    image: "/sports/hang-gliding.jpg",
  },
  {
    id: "kiteboarding",
    title: "Kiteboarding",
    description:
      "Get on the water and learn to ride. We find a good coach and location so your group can start progressing straight away.",
    image: "https://images.unsplash.com/photo-1768639400733-45d6cead226a?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "mountaineering",
    title: "Mountaineering & Climbing",
    description:
      "Climb rock, explore the coast or head into the hills. We build the day around your group with a qualified guide.",
    image: "/sports/mountaineering-carousel-v1.webp",
  },
  {
    id: "paragliding",
    title: "Paragliding",
    description:
      "Fly tandem or start training with a BHPA school. We organise the coach and the day so you can just enjoy being in the air.",
    image: "/sports/paragliding-carousel-v1.webp",
    position: "50% 36%",
  },
  {
    id: "scuba-diving",
    title: "Scuba Diving",
    description:
      "Try a dive or start a course with your group. We match you with a BSAC or PADI centre and sort the details.",
    image: "/sports/scuba-diving.jpg",
    position: "42% 48%",
  },
  {
    id: "skateboarding",
    title: "Skateboarding",
    description:
      "Learn the basics or push your skills at a park. We find a coach or skate school so the whole group can get rolling.",
    image: "/sports/skateboarding.jpg",
    position: "50% 32%",
  },
  {
    id: "kayaking",
    title: "Kayaking & Rafting",
    description:
      "Paddle sheltered water or take on white water with a guide. We organise the coach and the session so you can just enjoy the water.",
    image: "/sports/kayaking.jpg",
    position: "50% 42%",
  },
  {
    id: "mountain-biking",
    title: "Mountain Biking",
    description:
      "Ride trails with proper coaching. We match you with the right coach or centre for a solid day out on the bike.",
    image: "/sports/mountain-biking-carousel-v1.webp",
  },
  {
    id: "surfing",
    title: "Surfing",
    description:
      "Get in the water and catch some waves. We find a coach and a suitable beach so your group can learn and have a proper session.",
    image: "/sports/surfing.jpg",
    position: "50% 36%",
  },
  {
    id: "wakeboarding",
    title: "Wakeboarding",
    description:
      "Ride behind a boat or on a cable with coaching. We organise the centre or driver so you can just turn up and go.",
    image: "https://images.unsplash.com/photo-1666032234128-abc3e45bd1dc?auto=format&fit=crop&w=2000&q=80",
  },
  {
    id: "wingsuit-flying",
    title: "Wingsuit Flying",
    description:
      "For experienced skydivers ready to progress. We organise a structured session with the right coach.",
    image: "/sports/wingsuit-flying-carousel-v1.webp",
  },
];
