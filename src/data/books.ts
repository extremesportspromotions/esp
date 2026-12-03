/**
 * ESP books library, taken from the December 2026 books PDF.
 * Titles and authors are as given there. Buy links are Amazon.co.uk product
 * pages (/dp/ASIN) where a single edition could be confirmed; otherwise the
 * original search link is kept and no cover is shown.
 * Cover images are loaded remotely from Amazon (m.media-amazon.com), not hosted.
 * Each book appears once, on the most fitting sport shelf.
 * Vague unnamed groups from the PDF are omitted (see the preview report).
 */
export type Book = {
  title: string;
  author: string;
  href: string;
  /** Official Amazon cover, loaded remotely from m.media-amazon.com. */
  coverUrl?: string;
};

/** Official Amazon product-page cover. Do not host a copy in the repo. */
export function amazonCover(asin: string): string {
  return `https://m.media-amazon.com/images/P/${asin}.01._SCLZZZZZZZ_.jpg`;
}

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
        href: "https://www.amazon.co.uk/dp/0099771012",
        coverUrl: amazonCover("0099771012"),
      },
      {
        title: "Into Thin Air",
        author: "Jon Krakauer",
        href: "https://www.amazon.co.uk/dp/1447200187",
        coverUrl: amazonCover("1447200187"),
      },
      {
        title: "Alone on the Wall",
        author: "Alex Honnold (with David Roberts)",
        href: "https://www.amazon.co.uk/dp/1529034426",
        coverUrl: amazonCover("1529034426"),
      },
      {
        title: "Extreme Alpinism: Climbing Light, Fast, and High",
        author: "Mark Twight",
        href: "https://www.amazon.co.uk/dp/0898866545",
        coverUrl: amazonCover("0898866545"),
      },
      {
        title: "Mountaineering: The Freedom of the Hills (10th Edition)",
        author: "The Mountaineers",
        href: "https://www.amazon.co.uk/dp/1680516078",
        coverUrl: amazonCover("1680516078"),
      },
      {
        title: "Training for the New Alpinism",
        author: "Steve House & Scott Johnston",
        href: "https://www.amazon.co.uk/dp/193834023X",
        coverUrl: amazonCover("193834023X"),
      },
      {
        title: "The Rock Warrior’s Way",
        author: "Arno Ilgner",
        href: "https://www.amazon.co.uk/dp/0974011215",
        coverUrl: amazonCover("0974011215"),
      },
      {
        title: "The Crystal Horizon",
        author: "Reinhold Messner",
        href: "https://www.amazon.co.uk/dp/1861261764",
        coverUrl: amazonCover("1861261764"),
      },
      {
        title: "Beyond the Mountain",
        author: "Steve House",
        href: "https://www.amazon.co.uk/dp/1906148201",
        coverUrl: amazonCover("1906148201"),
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
        href: "https://www.amazon.co.uk/dp/0936310146",
        coverUrl: amazonCover("0936310146"),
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
        href: "https://www.amazon.co.uk/dp/1616084464",
        coverUrl: amazonCover("1616084464"),
      },
      {
        title: "The Parachute and Its Pilot",
        author: "Brian Germain",
        href: "https://www.amazon.co.uk/dp/0977627721",
        coverUrl: amazonCover("0977627721"),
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
        href: "https://www.amazon.co.uk/dp/1933060328",
        coverUrl: amazonCover("1933060328"),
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
        href: "https://www.amazon.co.uk/dp/0984555617",
        coverUrl: amazonCover("0984555617"),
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
        href: "https://www.amazon.co.uk/dp/093631012X",
        coverUrl: amazonCover("093631012X"),
      },
      {
        title: "Hang-Gliding and Paragliding",
        author: "John Allan",
        href: "https://www.amazon.co.uk/dp/1914087992",
        coverUrl: amazonCover("1914087992"),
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
        href: "https://www.amazon.co.uk/dp/155297992X",
        coverUrl: amazonCover("155297992X"),
      },
      {
        title: "Growing Wings: The Inside Story of Red Bull Racing",
        author: "Ben Hunt",
        href: "https://www.amazon.co.uk/dp/1529929342",
        coverUrl: amazonCover("1529929342"),
      },
    ],
  },
];

export const bookCount = bookShelves.reduce((n, s) => n + s.books.length, 0);
