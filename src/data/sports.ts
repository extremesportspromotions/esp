export type Sport = {
  id: string;
  name: string;
  description: string;
  image: string;
  alt: string;
  /** CSS object-position to keep the action centred in the carousel crop */
  imagePosition?: string;
  /** Beginner guide linked from the homepage carousel photo */
  guide: string;
  /** Optional homepage carousel video */
  video?: string;
  /** Optional attribution shown below the carousel media */
  credit?: string;
  /** Optional CSS object-position for the carousel video */
  videoPosition?: string;
  /** Optional short notice shown on the carousel card and in the enquiry form's sport list */
  notice?: string;
  /** Optional wider label (map filters, cards and popups, guide filters, enquiry form) instead of `name` */
  mapLabel?: string;
  /** Set false to keep a sport off the homepage carousel (it still appears on the map, guides and enquiry form) */
  carousel?: boolean;
};

export const sports: Sport[] = [
  {
    id: "mountaineering",
    guide: "/guides/mountaineering-for-beginners-uk",
    video: "/carousel-clips/carousel-01-mountaineering-v3-720.mp4",
    videoPosition: "50% 35%",
    name: "Mountaineering",
    mapLabel: "Mountaineering, climbing & coasteering",
    description:
      "Scale peaks, learn to rock climb or try coasteering with qualified guides who teach rope work, route finding and safety on rock and sea cliffs.",
    image: "/sports/mountaineering-carousel-v1.webp",
    alt: "Hiker on a mountain ridge looking out over a cloud inversion",
    imagePosition: "62% 58%",
  },
  {
    id: "scuba-diving",
    guide: "/guides/first-scuba-course",
    video: "/carousel-clips/carousel-02-scuba-diving.mp4",
    name: "Scuba Diving",
    description:
      "Explore reefs and wrecks alongside PADI/SSI pros who refine buoyancy, navigation, and underwater confidence.",
    image: "/sports/scuba-diving.jpg",
    alt: "Scuba diver observing an anemone with clownfish on a coral reef",
    imagePosition: "42% 48%",
  },
  {
    id: "paragliding",
    guide: "/guides/learn-to-paraglide-uk",
    video: "/carousel-clips/carousel-03-paragliding-v2.mp4",
    name: "Paragliding",
    description:
      "Launch into thermal soaring with instructors who coach launches, turns, and landing technique from day one.",
    image: "/sports/paragliding-carousel-v1.webp",
    alt: "Paraglider with a white, cyan and yellow wing over a mountain valley",
    imagePosition: "50% 36%",
  },
  {
    id: "mountain-biking",
    guide: "/guides/learn-to-mountain-bike-uk",
    video: "/carousel-clips/carousel-04-mountain-biking-v3.mp4",
    videoPosition: "60% 55%",
    name: "Mountain Biking",
    description:
      "Rip trails with coaches who dial in bike setup, cornering, and descending skills for every terrain level.",
    image:
      "/sports/mountain-biking-carousel-v1.webp",
    alt: "Mountain biker jumping a dirt trail through a sunlit forest",
  },
  {
    id: "wakeboarding",
    guide: "/guides/wakeboarding-for-beginners-uk",
    video: "/carousel-clips/carousel-05-wakeboarding-v2.mp4",
    videoPosition: "60% 65%",
    name: "Wakeboarding",
    description:
      "Progress from deep-water starts to aerial tricks with wake pros who film and break down every run.",
    image:
      "https://images.unsplash.com/photo-1666032234128-abc3e45bd1dc?auto=format&fit=crop&w=2000&q=80",
    alt: "Wakeboarder launching into the air above a lake with spray flying",
  },
  {
    id: "skydiving",
    guide: "/guides/first-tandem-skydive-uk",
    video: "/carousel-clips/carousel-06-skydiving-v2.mp4",
    name: "Skydiving",
    description:
      "Jump from a plane with British Skydiving instructors who teach tandem jumps, body flight, canopy control and safe progression.",
    image:
      "https://images.unsplash.com/photo-1474623809196-26c1d33457cc?auto=format&fit=crop&w=2000&q=80",
    alt: "Four skydivers freefalling in formation high above the countryside",
  },
  {
    id: "wind-tunnel",
    carousel: false,
    guide: "/guides/indoor-skydiving-wind-tunnel-uk",
    name: "Wind Tunnel",
    mapLabel: "Indoor Skydiving (Wind Tunnel)",
    description:
      "Fly on a vertical column of air inside an indoor wind tunnel with IBA-qualified instructors — the feeling of freefall with no aircraft and no parachute.",
    image: "/sports/wind-tunnel.jpg",
    alt: "Flyer floating horizontally inside a glass-walled indoor vertical wind tunnel with an instructor",
  },
  {
    id: "motocross",
    guide: "/guides/motocross-for-beginners-uk",
    video: "/carousel-clips/carousel-07-motocross-v2.mp4",
    videoPosition: "50% 30%",
    name: "Motocross",
    description:
      "Build throttle control, jumps, and race craft with coaches who know the dirt track inside out.",
    image:
      "https://images.unsplash.com/photo-1517258307935-9764dad5d7de?auto=format&fit=crop&w=2000&q=80",
    alt: "Motocross rider airborne on a dirt bike against a bright cloudy sky",
  },
  {
    id: "kiteboarding",
    guide: "/guides/kiteboarding-for-beginners-uk",
    video: "/carousel-clips/carousel-08-kiteboarding-v2.mp4",
    name: "Kiteboarding",
    description:
      "Master kite power and board skills with IKO coaches who prioritize wind awareness and water starts.",
    image:
      "https://images.unsplash.com/photo-1768639400733-45d6cead226a?auto=format&fit=crop&w=2000&q=80",
    alt: "Kiteboarder carving across turquoise water under a large blue kite",
  },
  {
    id: "wingsuit-flying",
    guide: "/guides/wingsuit-flying-for-beginners-uk",
    video: "/carousel-clips/carousel-09-wingsuit-flying.mp4",
    credit: "Ace_NoOne, CC BY-SA 2.0",
    name: "Wingsuit Flying",
    description:
      "Fly a wingsuit from a plane once you're an experienced skydiver, trained by British Skydiving instructors at UK drop zones.",
    image:
      "/sports/wingsuit-flying-carousel-v1.webp",
    alt: "Wingsuit flyer in a blue suit perched on a cliff edge above a mountain valley",
  },
  {
    id: "skateboarding",
    guide: "/guides/skateboarding-for-beginners-uk",
    video: "/carousel-clips/carousel-10-skateboarding.mp4",
    credit: "blackmarketmusic, Pixabay Content License, https://pixabay.com/videos/id-275498/",
    name: "Skateboarding",
    description:
      "Learn park and street basics on a skateboard or a BMX, or refine technical lines, with coaches who know the scene.",
    image: "/sports/skateboarding.jpg",
    alt: "Skateboarder mid-air grab at a skatepark against a sunset sky",
    imagePosition: "50% 32%",
  },
  {
    id: "bmx",
    carousel: false,
    guide: "/guides/bmx-for-beginners-uk",
    name: "BMX",
    description:
      "Try BMX racing or freestyle at a club or track, with coaches who teach bike handling, gate starts and park skills.",
    image: "/sports/bmx.jpg",
    alt: "BMX rider in a helmet flying a trick over a skatepark rail under a bright sky",
  },
  {
    id: "surfing",
    guide: "/guides/surfing-for-beginners-uk",
    video: "/carousel-clips/carousel-11-surfing.mp4",
    name: "Surfing",
    description:
      "Read waves, improve paddle fitness, and refine your pop-up with coastal coaches matched to your level.",
    image: "/sports/surfing.jpg",
    alt: "Surfer launching an aerial off a wave in golden-hour spray",
    imagePosition: "50% 36%",
  },
  {
    id: "base-jumping",
    guide: "/guides/base-jumping-for-beginners-uk",
    video: "/carousel-clips/carousel-12-base-jumping.mp4",
    credit: "Quest Films, CC BY 3.0",
    name: "BASE Jumping",
    notice:
      "Arranged by ESP only after you hold the required skydiving qualifications. Not a beginner booking.",
    description:
      "Progress carefully with experienced BASE mentors covering gear, exit technique, and site-specific risk.",
    image: "/sports/base-jumping.jpg",
    alt: "Two BASE jumpers falling from a cliff above a deep fjord",
    imagePosition: "62% 36%",
  },
  {
    id: "snowboarding",
    guide: "/guides/beginners-guide-to-snowboarding-uk",
    video: "/carousel-clips/carousel-13-snowboarding.mp4",
    name: "Snowboarding",
    mapLabel: "Snowboarding & skiing",
    description:
      "Learn to snowboard or ski on UK indoor and dry slopes, or take it to the mountains, with instructors who coach edge control and confidence.",
    image: "/sports/snowboarding.jpg",
    alt: "Snowboarder in black kit carving hard with powder spray",
    imagePosition: "48% 55%",
  },
  {
    id: "kayaking",
    guide: "/guides/kayaking-for-beginners-uk",
    video: "/carousel-clips/carousel-14-kayaking-v2.mp4",
    name: "Kayaking",
    mapLabel: "Kayaking & rafting",
    description:
      "From flatwater basics to white water kayaking and rafting, paddle with coaches who put stroke technique and safety first.",
    image: "/sports/kayaking.jpg",
    alt: "POV of orange kayaks paddling a tree-lined waterway",
    imagePosition: "50% 42%",
  },
  {
    id: "hang-gliding",
    guide: "/guides/hang-gliding-for-beginners-uk",
    video: "/carousel-clips/carousel-15-hang-gliding-v2.mp4",
    name: "Hang Gliding",
    description:
      "Feel the ridge lift with hang-gliding instructors who walk you from ground handling to soaring flights.",
    image: "/sports/hang-gliding.jpg",
    alt: "Hang glider with a white wing and orange-red leading edge against a clear blue sky",
    imagePosition: "50% 45%",
  },
];

/** The homepage carousel's sports (15 clips). BMX is still a covered sport on the map, guides and enquiry form, and is left off the carousel only. There are 16 sports in the live list. */
export const carouselSports: Sport[] = sports.filter((s) => s.carousel !== false);
