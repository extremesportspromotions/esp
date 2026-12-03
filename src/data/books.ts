/**
 * ESP books library, taken from the December 2026 books PDF.
 * Titles, authors and Amazon.co.uk links are as given there.
 * Each book appears once, on the most fitting sport shelf.
 * Vague unnamed groups from the PDF are omitted (see the preview report).
 */
export type Book = {
  title: string;
  author: string;
  href: string;
};

export type BookShelf = {
  id: string;
  name: string;
  books: Book[];
};

export const bookShelves: BookShelf[] = [
  {
    id: "mountaineering",
    name: "Mountaineering",
    books: [
      {
        title: "Touching the Void",
        author: "Joe Simpson",
        href: "https://www.amazon.co.uk/s?k=Touching+the+Void+Joe+Simpson",
      },
      {
        title: "Into Thin Air",
        author: "Jon Krakauer",
        href: "https://www.amazon.co.uk/s?k=Into+Thin+Air+Jon+Krakauer",
      },
      {
        title: "Alone on the Wall",
        author: "Alex Honnold (with David Roberts)",
        href: "https://www.amazon.co.uk/s?k=Alone+on+the+Wall+Alex+Honnold",
      },
      {
        title: "Extreme Alpinism: Climbing Light, Fast, and High",
        author: "Mark Twight",
        href: "https://www.amazon.co.uk/s?k=Extreme+Alpinism+Mark+Twight",
      },
      {
        title: "Mountaineering: The Freedom of the Hills (10th Edition)",
        author: "The Mountaineers",
        href: "https://www.amazon.co.uk/s?k=Mountaineering+The+Freedom+of+the+Hills",
      },
      {
        title: "Training for the New Alpinism",
        author: "Steve House & Scott Johnston",
        href: "https://www.amazon.co.uk/s?k=Training+for+the+New+Alpinism+Steve+House",
      },
      {
        title: "The Rock Warrior’s Way",
        author: "Arno Ilgner",
        href: "https://www.amazon.co.uk/s?k=The+Rock+Warriors+Way+Arno+Ilgner",
      },
      {
        title: "The Crystal Horizon",
        author: "Reinhold Messner",
        href: "https://www.amazon.co.uk/s?k=The+Crystal+Horizon+Reinhold+Messner",
      },
      {
        title: "Beyond the Mountain",
        author: "Steve House",
        href: "https://www.amazon.co.uk/s?k=Beyond+the+Mountain+Steve+House",
      },
    ],
  },
  {
    id: "paragliding",
    name: "Paragliding",
    books: [
      {
        title: "The Art of Paragliding",
        author: "Dennis Pagen",
        href: "https://www.amazon.co.uk/s?k=The+Art+of+Paragliding+Dennis+Pagen",
      },
      {
        title: "Paragliding Flight: Walking on Air",
        author: "Dennis Pagen",
        href: "https://www.amazon.co.uk/s?k=Paragliding+Flight+Dennis+Pagen",
      },
    ],
  },
  {
    id: "mountain-biking",
    name: "Mountain Biking",
    books: [
      {
        title: "Red Bull Rampage Photobook",
        author: "Christian Pondella",
        href: "https://www.amazon.co.uk/s?k=Red+Bull+Rampage+Photobook",
      },
    ],
  },
  {
    id: "skydiving",
    name: "Skydiving",
    books: [
      {
        title: "Above All Else",
        author: "Dan Brodsky-Chenfeld",
        href: "https://www.amazon.co.uk/s?k=Above+All+Else+Dan+Brodsky-Chenfeld",
      },
      {
        title: "The Parachute and Its Pilot",
        author: "Brian Germain",
        href: "https://www.amazon.co.uk/s?k=The+Parachute+and+Its+Pilot+Brian+Germain",
      },
    ],
  },
  {
    id: "motocross",
    name: "Motocross",
    books: [
      {
        title: "The Big Jump",
        author: "Travis Pastrana",
        href: "https://www.amazon.co.uk/s?k=Travis+Pastrana+The+Big+Jump",
      },
    ],
  },
  {
    id: "base-jumping",
    name: "BASE Jumping",
    books: [
      {
        title: "The Great Book of BASE",
        author: "Matt Gerdes",
        href: "https://www.amazon.co.uk/s?k=The+Great+Book+of+BASE+Matt+Gerdes",
      },
    ],
  },
  {
    id: "hang-gliding",
    name: "Hang Gliding",
    books: [
      {
        title: "Hang Gliding Training Manual / Performance Flying",
        author: "Dennis Pagen series",
        href: "https://www.amazon.co.uk/s?k=Dennis+Pagen+hang+gliding",
      },
      {
        title: "Hang-Gliding and Paragliding",
        author: "John Allan",
        href: "https://www.amazon.co.uk/s?k=Hang-Gliding+and+Paragliding+John+Allan",
      },
    ],
  },
  {
    id: "general",
    name: "General",
    books: [
      {
        title: "Extreme Sports: In Search of the Ultimate Thrill",
        author: "Joe Tomlinson",
        href: "https://www.amazon.co.uk/s?k=Extreme+Sports+In+Search+of+the+Ultimate+Thrill",
      },
      {
        title: "Growing Wings: The Inside Story of Red Bull Racing",
        author: "Ben Hunt",
        href: "https://www.amazon.co.uk/s?k=Growing+Wings+Red+Bull+Ben+Hunt",
      },
    ],
  },
];

export const bookCount = bookShelves.reduce((n, s) => n + s.books.length, 0);
