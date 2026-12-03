/**
 * ESP films and documentaries, taken from the December 2026 films PDF.
 * Titles, official trailer URLs and UK availability notes are as given there,
 * except the word "free" is dropped from availability notes where it appeared.
 * Titles listed as "Search YouTube" in the PDF have a trailer URL only where
 * an official studio, Netflix, Red Bull, HBO or film-channel trailer could be confirmed.
 */
export type Film = {
  title: string;
  year: string;
  details: string;
  availability: string;
  /** Official YouTube watch URL, when the PDF gave one. */
  trailerUrl?: string;
  trailerCredit?: string;
};

export type FilmShelf = {
  id: string;
  name: string;
  films: Film[];
};

export const filmsWithoutTrailer = [
  "Point Break (1991)",
] as const;

export const filmShelves: FilmShelf[] = [
  {
    id: "climbing-mountaineering",
    name: "Climbing and mountaineering",
    films: [
      {
        title: "Free Solo",
        year: "2018",
        details:
          "Jimmy Chin & Elizabeth Chai Vasarhelyi. Alex Honnold’s free solo of El Capitan. Oscar winner. ~100 min. UK 12A.",
        availability: "Disney+. Rent/buy: Amazon, Apple TV, Sky Store. Physical Blu-ray/DVD.",
        trailerUrl: "https://www.youtube.com/watch?v=urRVZ4SW7WU",
        trailerCredit: "National Geographic official",
      },
      {
        title: "The Dawn Wall",
        year: "2017",
        details: "Josh Lowell & Peter Mortimer. Tommy Caldwell & Kevin Jorgeson on the Dawn Wall. ~100 min. UK 15.",
        availability: "Physical Blu-ray/DVD widely available. Limited streaming.",
        trailerUrl: "https://www.youtube.com/watch?v=edfw9ip9sCQ",
        trailerCredit: "Red Bull official",
      },
      {
        title: "Meru",
        year: "2015",
        details: "Jimmy Chin & Elizabeth Chai Vasarhelyi. Shark’s Fin of Mount Meru. ~90 min. UK 15.",
        availability: "On Red Bull TV. Amazon, Apple TV, Sky Store. Physical DVD.",
        trailerUrl: "https://www.youtube.com/watch?v=YvS6O9lVkkg",
        trailerCredit: "Music Box Films official",
      },
      {
        title: "The Alpinist",
        year: "2021",
        details: "Peter Mortimer & Nick Rosen. Marc-André Leclerc. ~92 min. UK 12A.",
        availability: "Amazon Video, Apple TV, Sky Store (rent/buy). Physical available.",
        trailerUrl: "https://www.youtube.com/watch?v=BRn9H_I8LXs",
        trailerCredit: "Dogwoof UK official",
      },
      {
        title: "Touching the Void",
        year: "2003",
        details: "Docudrama based on Joe Simpson’s book. Siula Grande. ~106 min. UK 15.",
        availability: "Amazon Video, Apple TV, Sky Store, NOW. Physical DVD/Blu-ray.",
        trailerUrl: "https://www.youtube.com/watch?v=jtnqVZEktyg",
        trailerCredit: "Rotten Tomatoes Classic",
      },
      {
        title: "Valley Uprising",
        year: "2014",
        details:
          "Peter Mortimer, Nick Rosen, Josh Lowell. History of Yosemite climbing counterculture. Narrated by Peter Sarsgaard. ~103 min.",
        availability: "Amazon Prime Video (rent/buy). Physical available.",
        trailerUrl: "https://www.youtube.com/watch?v=o86TpaSBcWw",
        trailerCredit: "REEL ROCK official",
      },
      {
        title: "14 Peaks: Nothing Is Impossible",
        year: "2021",
        details:
          "Torquil Jones. Nirmal “Nimsdai” Purja’s Project Possible — all 14 eight-thousanders in under 7 months. ~101 min.",
        availability: "Netflix.",
        trailerUrl: "https://www.youtube.com/watch?v=8QH5hBOoz08",
        trailerCredit: "Netflix official",
      },
      {
        title: "Race to the Summit",
        year: "2023",
        details: "Ueli Steck vs Dani Arnold speed climbing. ~90 min.",
        availability: "Netflix.",
        trailerUrl: "https://www.youtube.com/watch?v=wEzoqk5jdMs",
        trailerCredit: "Netflix official",
      },
      {
        title: "Mountain Queen: The Summits of Lhakpa Sherpa",
        year: "2024",
        details: "Lhakpa Sherpa’s 10 Everest summits. ~104 min.",
        availability: "Netflix.",
        trailerUrl: "https://www.youtube.com/watch?v=0yz5F9WtmsI",
        trailerCredit: "Netflix official",
      },
    ],
  },
  {
    id: "skydiving-base-wingsuit",
    name: "Skydiving, BASE jumping and wingsuit",
    films: [
      {
        title: "Point Break",
        year: "2015",
        details:
          "Ericson Core. Extreme sports-heavy remake (surfing, wingsuit, snowboarding, motocross, climbing). ~114 min.",
        availability: "Physical Blu-ray/DVD on Amazon UK. Digital rent/buy.",
        // PDF listed two YouTube links and did not label an official one. First listed is used.
        trailerUrl: "https://www.youtube.com/watch?v=ncvFAm4kYCo",
      },
      {
        title: "Sunshine Superman",
        year: "2014",
        details: "Carl Boenish, father of BASE jumping. ~100 min.",
        availability: "Sky Store / Amazon. Extreme Sports Collection.",
        trailerUrl: "https://www.youtube.com/watch?v=6TiG1swMbNM",
        trailerCredit: "Magnolia Pictures official",
      },
      {
        title: "McConkey",
        year: "2013",
        details: "Shane McConkey — freeskiing pioneer and ski-BASE jumper. Red Bull / Matchstick. ~90 min.",
        availability: "Red Bull TV. Physical DVD. Amazon digital.",
        trailerUrl: "https://www.youtube.com/watch?v=pelGCbQd4n8",
        trailerCredit: "Red Bull teaser",
      },
      {
        title: "20 Seconds of Joy",
        year: "2007",
        details: "Norwegian BASE jumper Karina Hollekim.",
        availability: "Check Amazon / digital platforms.",
        trailerUrl: "https://www.youtube.com/watch?v=uoANL1N-5l8",
        trailerCredit: "F24 Film official",
      },
    ],
  },
  {
    id: "snowboarding-skiing",
    name: "Snowboarding and skiing",
    films: [
      {
        title: "The Art of Flight",
        year: "2011",
        details: "Travis Rice and crew. Groundbreaking snowboarding cinematography. Red Bull.",
        availability: "On Red Bull TV. Amazon physical/digital.",
        trailerUrl: "https://www.youtube.com/watch?v=kh29_SERH0Y",
        trailerCredit: "Red Bull official",
      },
      {
        title: "The Fourth Phase",
        year: "2016",
        details: "Travis Rice. Sequel-style snowboarding film.",
        availability: "Red Bull TV / Amazon.",
        trailerUrl: "https://www.youtube.com/watch?v=2JHE2zkRfW4",
        trailerCredit: "Red Bull official",
      },
      {
        title: "The Crash Reel",
        year: "2013",
        details: "Kevin Pearce snowboarding recovery story (rivalry with Shaun White).",
        availability: "Amazon, Apple TV, etc.",
        trailerUrl: "https://www.youtube.com/watch?v=mIB_D_JAVCw",
        trailerCredit: "Phase 4 Films official",
      },
      {
        title: "Steep",
        year: "2007",
        details: "Big-mountain skiing.",
        availability: "Amazon digital / physical.",
        trailerUrl: "https://www.youtube.com/watch?v=Cr7_4LrF8As",
        trailerCredit: "Sony Pictures Classics official",
      },
      {
        title: "Point Break",
        year: "1991",
        details: "Classic with Keanu Reeves & Patrick Swayze. Surfing + skydiving. ~122 min.",
        availability: "Widely available physical 4K/Blu-ray/DVD on Amazon UK. Streaming.",
      },
    ],
  },
  {
    id: "surfing-broader",
    name: "Surfing and broader extreme sports",
    films: [
      {
        title: "Riding Giants",
        year: "2004",
        details: "Stacy Peralta. History of big-wave surfing. ~105 min.",
        availability: "Amazon digital / physical DVD.",
        trailerUrl: "https://www.youtube.com/watch?v=ADy8f6t4Ri8",
      },
      {
        title: "Momentum Generation",
        year: "2018",
        details: "1990s North Shore surfing generation.",
        availability: "Amazon / streaming platforms.",
        trailerUrl: "https://www.youtube.com/watch?v=rNxI2UPwNh0",
        trailerCredit: "HBO official",
      },
      {
        title: "The Search for Freedom",
        year: "2015",
        details:
          "Jon Long. Evolution of extreme sports. Features Tony Hawk, Kelly Slater, Shane McConkey, Danny Way and more. ~92 min.",
        availability: "Amazon UK DVD/Blu-ray. Digital options.",
        trailerUrl: "https://www.youtube.com/watch?v=jacdUvqRJzg",
      },
    ],
  },
];

export const filmCount = filmShelves.reduce((n, s) => n + s.films.length, 0);

export function youtubeId(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (u.hostname.replace(/^www\./, "") === "youtube.com" || u.hostname === "m.youtube.com") {
      return u.searchParams.get("v") ?? undefined;
    }
    if (u.hostname === "youtu.be") {
      return u.pathname.replace(/^\//, "") || undefined;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/** Official YouTube thumbnail, loaded remotely from i.ytimg.com. hqdefault is present for every video. */
export function youtubeThumb(url: string): string | undefined {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}
