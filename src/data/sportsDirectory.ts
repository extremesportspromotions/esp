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
  /** What each fee type means for this sport. Facts only from the site's sport data, guides, hubs and Matthew's brief. */
  offers: { experience: string; training: string; group: string };
};

export const directoryCards: DirectoryCard[] = [
  {
    id: "skydiving",
    title: "Skydiving",
    description:
      "Jump out of a plane or fly in a wind tunnel with your group. We match you with a British Skydiving centre and sort the whole day so you can just show up and enjoy it.",
    image: "https://images.unsplash.com/photo-1474623809196-26c1d33457cc?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "One day, one big first. Jump from a plane or fly in a wind tunnel, matched with a British Skydiving centre.",
      training: "Ready to learn properly? Train on AFF or the Category System, then work through the licences at your own pace.",
      group: "Up to 5 of you, one jump day. We match your group with a British Skydiving centre and sort the whole day.",
    },
  },
  {
    id: "base-jumping",
    title: "BASE Jumping",
    description:
      "For experienced jumpers ready for the next step. We organise a structured session or progression path with the right coach.",
    image: "/sports/base-jumping.jpg",
    position: "62% 36%",
    offers: {
      experience: "Not a beginner booking. Arranged only once you hold the required skydiving qualifications: a structured session with the right coach.",
      training: "A progression path with the right coach, for experienced jumpers only. Every BASE route starts with skydiving experience.",
      group: "For experienced jumpers only, up to 5. Arranged only once the required skydiving qualifications are held.",
    },
  },
  {
    id: "snowboarding",
    title: "Snowboarding & Skiing",
    description:
      "Ride real snow or indoor slopes with your group. We find the right centre or instructor and set up a day you’ll all remember.",
    image: "/sports/snowboarding.jpg",
    position: "48% 55%",
    offers: {
      experience: "Your first day on a board or skis. Real snow or indoor slopes, with an instructor who coaches edge control and confidence.",
      training: "Build it up over a course on UK indoor and dry slopes, or in the mountains, with instructors who coach edge control.",
      group: "Up to 5 on the slopes together. We find the right centre or instructor and set up a day you’ll all remember.",
    },
  },
  {
    id: "motocross",
    title: "Motocross",
    description:
      "Get on the track with proper coaching. We match you with an ACU-affiliated club so your group can ride safely and have a proper day out.",
    image: "https://images.unsplash.com/photo-1517258307935-9764dad5d7de?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Get on the track for a day of proper coaching, matched with an ACU-affiliated club.",
      training: "Build throttle control, jumps and race craft over a course with coaches who know the dirt track inside out.",
      group: "Up to 5 riders, one track day. We match your group with an ACU-affiliated club to ride safely and have a proper day out.",
    },
  },
  {
    id: "hang-gliding",
    title: "Hang Gliding",
    description:
      "Take to the sky on a tandem or training flight. We organise everything with a BHPA school so you can focus on the view.",
    image: "/sports/hang-gliding.jpg",
    offers: {
      experience: "Take to the sky on a tandem or training flight, arranged with a BHPA school so you can focus on the view.",
      training: "Go from ground handling to soaring flights with hang-gliding instructors at a BHPA school.",
      group: "Up to 5 of you, taking to the sky. We organise everything with a BHPA school.",
    },
  },
  {
    id: "kiteboarding",
    title: "Kiteboarding",
    description:
      "Get on the water and learn to ride. We find a good coach and location so your group can start progressing straight away.",
    image: "https://images.unsplash.com/photo-1768639400733-45d6cead226a?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Get on the water and learn to ride. We find a good coach and location for your day.",
      training: "Master kite power and board skills with IKO coaches who put wind awareness and water starts first.",
      group: "Up to 5 learning together. We find a good coach and location so your group can start progressing straight away.",
    },
  },
  {
    id: "mountaineering",
    title: "Mountaineering & Climbing",
    description:
      "Climb rock, explore the coast or head into the hills. We build the day around your group with a qualified guide.",
    image: "/sports/mountaineering-carousel-v1.webp",
    offers: {
      experience: "Climb rock, explore the coast or head into the hills for a day, with a qualified guide.",
      training: "Learn rope work, route finding and safety on rock and sea cliffs with qualified guides, over a course.",
      group: "Up to 5 on the rock or the hill. We build the day around your group with a qualified guide.",
    },
  },
  {
    id: "paragliding",
    title: "Paragliding",
    description:
      "Fly tandem or start training with a BHPA school. We organise the coach and the day so you can just enjoy being in the air.",
    image: "/sports/paragliding-carousel-v1.webp",
    position: "50% 36%",
    offers: {
      experience: "Fly tandem and just enjoy being in the air. We organise the coach and the day with a BHPA school.",
      training: "Start training with a BHPA school. Instructors coach launches, turns and landing technique from day one.",
      group: "Up to 5 in the air together. We organise the coach and the day so you can just enjoy it.",
    },
  },
  {
    id: "scuba-diving",
    title: "Scuba Diving",
    description:
      "Try a dive or start a course with your group. We match you with a BSAC or PADI centre and sort the details.",
    image: "/sports/scuba-diving.jpg",
    position: "42% 48%",
    offers: {
      experience: "Try a dive. We match you with a BSAC or PADI centre and sort the details.",
      training: "Start a course and build buoyancy, navigation and underwater confidence with a BSAC or PADI centre.",
      group: "Up to 5 diving together. We match your group with a BSAC or PADI centre and sort the details.",
    },
  },
  {
    id: "skateboarding",
    title: "Skateboarding",
    description:
      "Learn the basics or push your skills at a park. We find a coach or skate school so the whole group can get rolling.",
    image: "/sports/skateboarding.jpg",
    position: "50% 32%",
    offers: {
      experience: "Learn the basics at a park in a day, with a coach or skate school.",
      training: "Push your skills and refine technical lines over a course with a coach who knows the scene.",
      group: "Up to 5 rolling together. We find a coach or skate school so the whole group can get rolling.",
    },
  },
  {
    id: "kayaking",
    title: "Kayaking & Rafting",
    description:
      "Paddle sheltered water or take on white water with a guide. We organise the coach and the session so you can just enjoy the water.",
    image: "/sports/kayaking.jpg",
    position: "50% 42%",
    offers: {
      experience: "Paddle sheltered water or take on white water with a guide for the day.",
      training: "From flatwater basics to white water, learn with coaches who put stroke technique and safety first.",
      group: "Up to 5 on the water. We organise the coach and the session so you can just enjoy it.",
    },
  },
  {
    id: "mountain-biking",
    title: "Mountain Biking",
    description:
      "Ride trails with proper coaching. We match you with the right coach or centre for a solid day out on the bike.",
    image: "/sports/mountain-biking-carousel-v1.webp",
    offers: {
      experience: "Ride trails for a day with proper coaching. We match you with the right coach or centre.",
      training: "Dial in bike setup, cornering and descending skills, whatever your terrain level, with proper coaching.",
      group: "Up to 5 on the trails. We match your group with the right coach or centre for a solid day out on the bike.",
    },
  },
  {
    id: "surfing",
    title: "Surfing",
    description:
      "Get in the water and catch some waves. We find a coach and a suitable beach so your group can learn and have a proper session.",
    image: "/sports/surfing.jpg",
    position: "50% 36%",
    offers: {
      experience: "Get in the water and catch some waves. We find a coach and a suitable beach for your day.",
      training: "Read waves, improve paddle fitness and refine your pop-up with a coastal coach matched to your level.",
      group: "Up to 5 in the surf. We find a coach and a suitable beach so your group can learn and have a proper session.",
    },
  },
  {
    id: "wakeboarding",
    title: "Wakeboarding",
    description:
      "Ride behind a boat or on a cable with coaching. We organise the centre or driver so you can just turn up and go.",
    image: "https://images.unsplash.com/photo-1666032234128-abc3e45bd1dc?auto=format&fit=crop&w=2000&q=80",
    offers: {
      experience: "Ride behind a boat or on a cable with coaching. We organise the centre or driver.",
      training: "Progress from deep-water starts to aerial tricks with wake pros who film and break down every run.",
      group: "Up to 5 on the water. We organise the centre or driver so you can just turn up and go.",
    },
  },
  {
    id: "wingsuit-flying",
    title: "Wingsuit Flying",
    description:
      "For experienced skydivers ready to progress. We organise a structured session with the right coach.",
    image: "/sports/wingsuit-flying-carousel-v1.webp",
    offers: {
      experience: "Not a first-timer booking. For experienced skydivers ready to progress: a structured session with the right coach.",
      training: "The route starts with the First Flight Course, once you’re an experienced skydiver.",
      group: "For experienced skydivers only, up to 5. We organise a structured session with the right coach.",
    },
  },
];
