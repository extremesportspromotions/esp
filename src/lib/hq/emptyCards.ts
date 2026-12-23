/**
 * Cards 2 to 7 on the private HQ (Matthew's HQ card plan, 16 Dec 2026:
 * "build the cards and in those cards the sections only. Leave these slots open and empty").
 * Card 2 – Bookings now holds Matthew's four department blueprints from his "ESP – CARD 2: BOOKINGS" PDF (23 Dec 2026).
 * Folder 2 is labelled "Corporate", as written in that PDF (it was "Cooperate" before).
 * Folder 3 keeps "Taylor Made", as Matthew wrote it. Folder anchors use the folder number, so the rename changes no links.
 * Cards 3 to 7 stay named and empty, ready for editing later.
 * Card 1 stays in src/lib/hq/cards.ts and is not touched.
 */
export type HqBlueprintSection = { title: string; text: string };
export type HqFolderBlueprint = {
  department: string;
  objective: string;
  commercial: string;
  sections: HqBlueprintSection[];
  endGoal: string;
};
export type HqEmptyFolder = { n: number; name: string; blueprint?: HqFolderBlueprint };
export type HqEmptyCard = { n: number; slug: string; title: string; folders: HqEmptyFolder[] };

const f = (names: string[]): HqEmptyFolder[] => names.map((name, i) => ({ n: i + 1, name }));

const CARD_2_BLUEPRINTS: Record<number, { name: string; blueprint: HqFolderBlueprint }> = {
  1: {
    name: "Training",
    blueprint: {
      department: "ESP Training & Experiences",
      objective:
        "Develop a profitable, scalable individual booking department covering experience days and professional training.",
      commercial: "£19.99 per person. Group opportunities increase revenue. Focus on volume, efficiency and profitability.",
      sections: [
        {
          title: "Purpose & Vision",
          text: "Self-running department generating and closing individual experience-day and full-course enquiries using existing website, directory and guides.",
        },
        {
          title: "Customers",
          text: "Individuals for experience days or qualifications; small private groups. Use existing public guides and listings.",
        },
        {
          title: "Lead Generation",
          text: "Convert existing traffic from directory, guides and price pages. Monitor form and inbox for highest-demand sports.",
        },
        {
          title: "Sales Strategy",
          text: "Structured response confirming fee and 14-day guarantee. Fast coach introduction. Lightweight follow-up. Process runnable by coordinator.",
        },
        {
          title: "Scalability",
          text: "Booking Coordinator role. Documented hand-off. Weekly reporting on volume and conversion. Staffing triggers based on volume.",
        },
      ],
      endGoal: "Department generates and manages bookings independently.",
    },
  },
  2: {
    name: "Corporate",
    blueprint: {
      department: "ESP Corporate Bookings",
      objective: "Develop a profitable, scalable group and corporate booking department.",
      commercial: "£19.99 per person. Larger groups increase total revenue. Prioritise group acquisition and efficient fulfilment.",
      sections: [
        {
          title: "Purpose & Vision",
          text: "Dedicated corporate and group stream running as its own operation using existing assets.",
        },
        {
          title: "Customers",
          text: "Companies, event organisers, party planners, sports teams. Use existing public pages.",
        },
        {
          title: "Lead Generation",
          text: "Convert existing traffic. Monitor and flag multi-person or company enquiries.",
        },
        {
          title: "Sales Strategy",
          text: "Structured group response with total fee. Single contact. Fast matching. Lightweight follow-up.",
        },
        {
          title: "Scalability",
          text: "Group Booking Coordinator role. Documented checklist. Weekly reporting on groups and headcount. Triggers based on volume.",
        },
      ],
      endGoal: "Scalable corporate and group operation without daily founder dependency.",
    },
  },
  3: {
    name: "Taylor Made",
    blueprint: {
      department: "ESP Bespoke Bookings",
      objective:
        "Develop a profitable, scalable bespoke booking department for individually designed experiences and packages.",
      commercial: "£19.99 per person. Larger or multi-element packages increase revenue.",
      sections: [
        {
          title: "Purpose & Vision",
          text: "Dedicated stream for custom-designed experiences using existing network.",
        },
        {
          title: "Customer Requirements",
          text: "Custom mixes, multi-sport, non-standard timing or focus. Use existing listings.",
        },
        {
          title: "Lead Generation",
          text: "Capture and flag non-standard enquiries from existing system.",
        },
        {
          title: "Package Development & Sales",
          text: "Scope, coordinate providers from network, present clear total, secure fee, hand off.",
        },
        {
          title: "Scalability",
          text: "Bespoke Booking Coordinator role. Documented checklist. Reporting on enquiries and conversion. Capacity triggers based on volume.",
        },
      ],
      endGoal:
        "Independently managed department designing experiences around requirements, scalable nationally and internationally.",
    },
  },
  4: {
    name: "International",
    blueprint: {
      department: "ESP International Bookings",
      objective: "Develop a profitable, scalable international booking department for worldwide experiences and training.",
      commercial: "£19.99 per person. Individual, group and adventure packages.",
      sections: [
        {
          title: "Purpose & Vision",
          text: "Dedicated international stream as future growth, separate from UK operation.",
        },
        {
          title: "International Markets",
          text: "English-speaking or high-tourism destinations; UK customers overseas; overseas customers. Use existing info as reference only.",
        },
        {
          title: "Lead Generation",
          text: "Flag existing enquiries mentioning overseas. Track demand.",
        },
        {
          title: "International Bookings",
          text: "Scope, identify providers, handle currency/payment/logistics notes, secure fee, introduce.",
        },
        {
          title: "Scalability",
          text: "International Booking Coordinator role. Checklist including currency steps. Reporting on countries and conversion. Automation opportunities.",
        },
      ],
      endGoal: "Independently managed international operation capable of organising experiences worldwide and expanding across countries.",
    },
  },
};

export const HQ_EMPTY_CARDS: HqEmptyCard[] = [
  {
    n: 2,
    slug: "card-2",
    title: "Card 2 – Bookings",
    folders: f(["Training", "Corporate", "Taylor Made", "International"]).map((fo) => ({
      ...fo,
      name: CARD_2_BLUEPRINTS[fo.n].name,
      blueprint: CARD_2_BLUEPRINTS[fo.n].blueprint,
    })),
  },
  { n: 3, slug: "card-3", title: "Card 3 – Shop", folders: f(["Clothing brand", "Affiliate marketing", "Platforms", "Partnerships"]) },
  { n: 4, slug: "card-4", title: "Card 4 – Media", folders: f(["Promotions", "Events", "Scripts", "Network"]) },
  { n: 5, slug: "card-5", title: "Card 5 – Information Centre", folders: f(["Training", "Reviews", "Competitions", "Rescue Teams"]) },
  { n: 6, slug: "card-6", title: "Card 6 – Social Media", folders: f(["YouTube", "Facebook", "Instagram", "Tiktok", "X"]) },
  { n: 7, slug: "card-7", title: "Card 7 – Software", folders: f(["App", "Directory", "International", "Partners"]) },
];

export const findEmptyCard = (slug: string) => HQ_EMPTY_CARDS.find((c) => c.slug === slug);
