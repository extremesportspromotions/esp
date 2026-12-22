/**
 * Sports Directory cards for the homepage, grouped into Land, Sea and Air carousels
 * (Matthew, 22 Dec 2026). Wind Tunnel (Indoor Skydiving) is separated from Skydiving.
 */
export type SportCategory = "land" | "sea" | "air";

export const SPORT_CATEGORIES: { id: SportCategory; title: string; subtitle: string }[] = [
  { id: "land", title: "Land", subtitle: "Mountains, trails, tracks, snow and skateparks" },
  { id: "sea", title: "Sea", subtitle: "Coast, reefs, waves, cables and white water" },
  { id: "air", title: "Air", subtitle: "Skydiving, indoor wind tunnels and free-flight" },
];

export type DirectoryCard = {
  id: string;
  category: SportCategory;
  title: string;
  description: string;
  image: string;
  /** CSS object-position to keep the action in frame */
  position?: string;
  /** What each fee type means for this sport. */
  offers: { experience: string; training: string; group: string };
};

export const directoryCards: DirectoryCard[] = [
  // LAND (5)
  {
    id: "mountaineering",
    category: "land",
    title: "Mountaineering & Climbing",
    description:
      "Climb rock, explore the coast or head into the hills. We build the day around you or your group with a qualified guide.",
    image: "/sports/mountaineering-carousel-v1.webp",
    offers: {
      experience: "Climb rock, explore the coast or head into the hills for a day, with a qualified guide.",
      training: "Learn rope work, route finding and safety on rock and sea cliffs with qualified guides, over a course.",
      group: "On the rock or the hill together. We build the day around your group with a qualified guide.",
    },
  },
  {
    id: "mountain-biking",
    category: "land",
    title: "Mountain Biking",
    description:
      "Ride trails with proper coaching. We match you with the right coach or centre for a solid day out on the bike.",
    image: "/sports/mountain-biking-carousel-v1.webp",
    offers: {
      experience: "Ride trails for a day with proper coaching. We match you with the right coach or centre.",
      training: "Dial in bike setup, cornering and descending skills, whatever your terrain level, with proper coaching.",
      group: "On the trails together. We match your group with the right coach or centre for a solid day out on the bike.",
    },
  },
  {
    id: "motocross",
    category: "land",
    title: "Motocross",
    description:
      "Get on the track with proper coaching. We match you with an ACU-affiliated club so you can ride safely and have a proper day out.",
    image: "https://images.unsplash.com/photo-1517258307935-9764dad5d7de?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Get on the track for a day of proper coaching, matched with an ACU-affiliated club.",
      training: "Build throttle control, jumps and race craft over a course with coaches who know the dirt track inside out.",
      group: "One track day together. We match your group with an ACU-affiliated club to ride safely and have a proper day out.",
    },
  },
  {
    id: "snowboarding",
    category: "land",
    title: "Snowboarding & Skiing",
    description:
      "Ride real snow or indoor slopes with qualified instructors. We find the right centre or coach and set up a day you’ll remember.",
    image: "/sports/snowboarding.jpg",
    position: "48% 55%",
    offers: {
      experience: "Your first day on a board or skis. Real snow or indoor slopes, with an instructor who coaches edge control and confidence.",
      training: "Build it up over a course on UK indoor and dry slopes, or in the mountains, with instructors who coach edge control.",
      group: "On the slopes together. We find the right centre or instructor and set up a day you’ll all remember.",
    },
  },
  {
    id: "skateboarding",
    category: "land",
    title: "Skateboarding",
    description:
      "Learn the basics or push your skills at a park. We find a coach or skate school so you or your group can get rolling.",
    image: "/sports/skateboarding.jpg",
    position: "50% 32%",
    offers: {
      experience: "Learn the basics at a park in a day, with a coach or skate school.",
      training: "Push your skills and refine technical lines over a course with a coach who knows the scene.",
      group: "Rolling together. We find a coach or skate school so the whole group can get rolling.",
    },
  },

  // SEA (5)
  {
    id: "scuba-diving",
    category: "sea",
    title: "Scuba Diving",
    description:
      "Try a dive or start a course solo or with your group. We match you with a BSAC or PADI centre and sort the details.",
    image: "/sports/scuba-diving.jpg",
    position: "42% 48%",
    offers: {
      experience: "Try a dive. We match you with a BSAC or PADI centre and sort the details.",
      training: "Start a course and build buoyancy, navigation and underwater confidence with a BSAC or PADI centre.",
      group: "Diving together. We match you with a BSAC or PADI centre and sort the details.",
    },
  },
  {
    id: "surfing",
    category: "sea",
    title: "Surfing",
    description:
      "Get in the water and catch some waves. We find a coach and a suitable beach so you can learn and have a proper session.",
    image: "/sports/surfing.jpg",
    position: "50% 36%",
    offers: {
      experience: "Get in the water and catch some waves. We find a coach and a suitable beach for your day.",
      training: "Read waves, improve paddle fitness and refine your pop-up with a coastal coach matched to your level.",
      group: "In the surf together. We find a coach and a suitable beach so your group can learn and have a proper session.",
    },
  },
  {
    id: "kiteboarding",
    category: "sea",
    title: "Kiteboarding",
    description:
      "Get on the water and learn to ride. We find a good coach and location so you can start progressing straight away.",
    image: "https://images.unsplash.com/photo-1768639400733-45d6cead226a?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Get on the water and learn to ride. We find a good coach and location for your day.",
      training: "Master kite power and board skills with IKO coaches who put wind awareness and water starts first.",
      group: "Learning together. We find a good coach and location so your group can start progressing straight away.",
    },
  },
  {
    id: "wakeboarding",
    category: "sea",
    title: "Wakeboarding",
    description:
      "Ride behind a boat or on a cable with coaching. We organise the centre or driver so you can just turn up and go.",
    image: "https://images.unsplash.com/photo-1666032234128-abc3e45bd1dc?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Ride behind a boat or on a cable with coaching. We organise the centre or driver.",
      training: "Progress from deep-water starts to aerial tricks with wake pros who film and break down every run.",
      group: "On the water together. We organise the centre or driver so you can just turn up and go.",
    },
  },
  {
    id: "kayaking",
    category: "sea",
    title: "Kayaking & Rafting",
    description:
      "Paddle sheltered water or take on white water with a guide. We organise the coach and the session so you can just enjoy the water.",
    image: "/sports/kayaking.jpg",
    position: "50% 42%",
    offers: {
      experience: "Paddle sheltered water or take on white water with a guide for the day.",
      training: "From flatwater basics to white water, learn with coaches who put stroke technique and safety first.",
      group: "On the water together. We organise the coach and the session so you can just enjoy it.",
    },
  },

  // AIR (6)
  {
    id: "skydiving",
    category: "air",
    title: "Skydiving",
    description:
      "Jump from a plane solo or with your group. We match you with a British Skydiving centre and sort the whole day so you can just show up and enjoy it.",
    image: "https://images.unsplash.com/photo-1474623809196-26c1d33457cc?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "One day, one big first. Jump from a plane, matched with a British Skydiving centre.",
      training: "Ready to learn properly? Train on AFF or the Category System, then work through the licences at your own pace.",
      group: "One jump day together. We match your group with a British Skydiving centre and sort the whole day.",
    },
  },
  {
    id: "wind-tunnel",
    category: "air",
    title: "Wind Tunnel (Indoor Skydiving)",
    description:
      "Fly on a vertical column of air inside an indoor wind tunnel with IBA-qualified instructors. No aircraft, no parachute — just pure bodyflight.",
    image: "/sports/wind-tunnel.jpg",
    position: "50% 45%",
    offers: {
      experience: "Experience the feeling of freefall indoors with an IBA-qualified instructor at a UK vertical wind tunnel.",
      training: "Build bodyflight skills and stability in the tunnel with structured coaching sessions.",
      group: "Fly together indoors at a UK wind tunnel — ideal for first-timers, families and groups.",
    },
  },
  {
    id: "paragliding",
    category: "air",
    title: "Paragliding",
    description:
      "Fly tandem or start training with a BHPA school. We organise the coach and the day so you can just enjoy being in the air.",
    image: "/sports/paragliding-carousel-v1.webp",
    position: "50% 36%",
    offers: {
      experience: "Fly tandem and just enjoy being in the air. We organise the coach and the day with a BHPA school.",
      training: "Start training with a BHPA school. Instructors coach launches, turns and landing technique from day one.",
      group: "In the air together. We organise the coach and the day so you can just enjoy it.",
    },
  },
  {
    id: "hang-gliding",
    category: "air",
    title: "Hang Gliding",
    description:
      "Take to the sky on a tandem or training flight. We organise everything with a BHPA school so you can focus on the view.",
    image: "/sports/hang-gliding.jpg",
    offers: {
      experience: "Take to the sky on a tandem or training flight, arranged with a BHPA school so you can focus on the view.",
      training: "Go from ground handling to soaring flights with hang-gliding instructors at a BHPA school.",
      group: "Taking to the sky together. We organise everything with a BHPA school.",
    },
  },
  {
    id: "wingsuit-flying",
    category: "air",
    title: "Wingsuit Flying",
    description:
      "For experienced skydivers ready to progress. We organise a structured session with the right coach.",
    image: "/sports/wingsuit-flying-carousel-v1.webp",
    offers: {
      experience: "Not a first-timer booking. For experienced skydivers ready to progress: a structured session with the right coach.",
      training: "The route starts with the First Flight Course, once you’re an experienced skydiver.",
      group: "For experienced skydivers only. We organise a structured session with the right coach.",
    },
  },
  {
    id: "base-jumping",
    category: "air",
    title: "BASE Jumping",
    description:
      "For experienced jumpers ready for the next step. We organise a structured session or progression path with the right coach.",
    image: "/sports/base-jumping.jpg",
    position: "62% 36%",
    offers: {
      experience: "Not a beginner booking. Arranged only once you hold the required skydiving qualifications: a structured session with the right coach.",
      training: "A progression path with the right coach, for experienced jumpers only. Every BASE route starts with skydiving experience.",
      group: "For experienced jumpers only. Arranged only once the required skydiving qualifications are held.",
    },
  },
];
