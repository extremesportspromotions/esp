/**
 * Cards 2 to 7 on the private HQ (Matthew's HQ card plan, 16 Dec 2026:
 * "build the cards and in those cards the sections only. Leave these slots open and empty").
 * Card 2 – Bookings now holds Matthew's four department blueprints from his "ESP – CARD 2: BOOKINGS" PDF (23 Dec 2026).
 * Folder 2 is labelled "Corporate", as written in that PDF (it was "Cooperate" before).
 * Folder 3 is labelled "Tailor-Made" in British English (Matthew's PDF wrote "Taylor Made"). Folder anchors use the folder number, so the rename changes no links.
 * Copy polished for British English, direct and easy to scan, as Matthew's living vision board (23 Dec 2026). Core ideas and structure kept.
 * Cards 3 to 7 hold Matthew's blueprints from his "ESP – CARD 3: SHOP" to "ESP – CARD 7: SOFTWARE" PDFs (23 Dec 2026),
 * folder blueprints, the ESP Network Flywheel (Card 4), the Locked review format (Card 5),
 * the all-platforms operating rule (Card 6) and the card intro plus core principles (Card 7).
 * Folder labels follow the PDFs: "Clothing Brand", "Affiliate Marketing" and "TikTok" (were "Clothing brand",
 * "Affiliate marketing" and "Tiktok"). Folder anchors use the folder number, so renames change no links.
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
/** A block of blueprint text as written in Matthew's Cards 3 to 7 PDFs. */
export type HqBlock =
  | { kind: "field"; label: string; text: string; tone: "plain" | "box" | "callout"; more?: string[] }
  | { kind: "text"; text: string }
  | { kind: "steps"; items: { title: string; text: string }[] }
  | { kind: "list"; heading: string; items: string[] }
  | { kind: "bullets"; heading: string | null; items: string[] };
export type HqEmptyFolder = { n: number; name: string; blueprint?: HqFolderBlueprint; blocks?: HqBlock[] };
export type HqEmptyCard = { n: number; slug: string; title: string; intro?: HqBlock[]; folders: HqEmptyFolder[]; after?: HqBlock[] };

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
          text: "Self-running department generating and closing individual experience-day and full-course enquiries through the existing website, directory and guides.",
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
          text: "Structured response confirming fee and 14-day guarantee. Fast coach introduction. Lightweight follow-up. Simple enough for a coordinator to run.",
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
    name: "Tailor-Made",
    blueprint: {
      department: "ESP Bespoke Bookings",
      objective:
        "Develop a profitable, scalable bespoke booking department for individually designed experiences and packages.",
      commercial: "£19.99 per person. Larger or multi-element packages increase revenue.",
      sections: [
        {
          title: "Purpose & Vision",
          text: "Dedicated stream for custom-designed experiences using the existing network.",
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
          text: "Scope the request, coordinate providers from the network, present a clear total, secure the fee, then hand off.",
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
          text: "Scope the booking, identify providers, note currency, payment and logistics, secure the fee, then introduce.",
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
    "n": 2,
    "slug": "card-2",
    "title": "Card 2 – Information Centre",
    "folders": [
      {
        "n": 1,
        "name": "Training",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Training Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Purpose",
            "text": "Develop ESP’s existing 130+ sports guides into a comprehensive UK training and education resource for students, coaches and clubs.",
            "tone": "plain"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Training Guides & Education",
                "text": "Maintain and expand existing guides. Beginner information, skills, techniques, progression, training pathways and preparation. Advice for students entering each sport."
              },
              {
                "title": "Qualifications & Careers",
                "text": "Coaching qualifications, instructor and professional pathways, training providers, recognised courses, career opportunities, progression from beginner to qualified instructor."
              },
              {
                "title": "UK Laws, Safety & Regulations",
                "text": "UK laws relevant to each sport, safety requirements and responsibilities, licensing, permissions and operating requirements, national and local regulations. Distinguish legal requirements from recommended good practice."
              },
              {
                "title": "Governing Bodies & Standards",
                "text": "Recognised governing bodies, official rules, standards and guidance, membership and qualification requirements, links to official resources, updates when guidance changes."
              },
              {
                "title": "Information Management & Development",
                "text": "Review existing guides for accuracy, identify missing information, keep current, reference reliable and official sources, expand the education library across all sports."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Operating principles",
            "text": "Prioritise UK information and legislation. Use governing bodies and official sources. Clearly identify country or region-specific information. Date-check information that can change. Never present general guidance as a substitute for professional instruction or official requirements.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term objective",
            "text": "Trusted, continually updated extreme-sports education centre that helps people understand a sport before participating, progress safely through training and find the right qualifications and coaching.",
            "tone": "callout",
            "more": [
              "Build on the existing guides. Audit before creating new material. Prioritise accuracy, UK compliance and useful links to official sources. Improve, expand and maintain one central information resource."
            ]
          }
        ]
      },
      {
        "n": 2,
        "name": "Reviews",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Reviews Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Purpose",
            "text": "Build and maintain a library of genuine club and experience reviews that help students and coaches choose the right places to train.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established approach",
            "text": "Reviews captured during personal club visits. Written and video formats. Published to website, Directory, guides and social channels.",
            "tone": "box"
          },
          {
            "kind": "bullets",
            "heading": "Locked review format (Sports Directory Agency)",
            "items": [
              "During visits: record own video, take own photos, write own reviews.",
              "Front card styled as an advert (photos, short description, prices) — Airbnb-style.",
              "Opening the card reveals the full written review + video content.",
              "These homemade articles from the guides section will be reused on the future Sports Directory Agency website (and later the app)."
            ]
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Club Reviews",
                "text": "Genuine written and video reviews of training facilities and clubs across the sports."
              },
              {
                "title": "Experience Reviews",
                "text": "First-hand accounts of experience days and training sessions."
              },
              {
                "title": "Review Standards",
                "text": "Clear criteria for accuracy, balance and usefulness. Permission and disclosure rules."
              },
              {
                "title": "Publishing & Integration",
                "text": "Add reviews to existing Directory listings, guides and search presence."
              },
              {
                "title": "Maintenance & Growth",
                "text": "Process for updating older reviews and expanding coverage as more visits take place."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Operating principles",
            "text": "Keep reviews genuine and based on actual visits. Link back to Directory and relevant guides. Distinguish personal experience from official standards.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term objective",
            "text": "Trusted review resource that supports informed decisions for students and coaches while strengthening club relationships. Same card format becomes the core listing design for the global directory (Card 7).",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 3,
        "name": "Competitions",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Competitions Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Purpose",
            "text": "Maintain a central guide to competitions and championships across the sports, with a monthly publishing rhythm that keeps content flowing.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established approach",
            "text": "All competitions already listed in guides. Monthly social posts covering the following month’s events. Links and videos shared to generate content and support learning.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Annual Competitions Guide",
                "text": "Keep one central guide covering competitions and championships throughout the year across the sports."
              },
              {
                "title": "Monthly Preview Posts",
                "text": "Publish a monthly overview of upcoming competitions for the following month."
              },
              {
                "title": "Links & Video Sharing",
                "text": "Share official links and relevant videos from championships to generate content and help others learn."
              },
              {
                "title": "Content Integration",
                "text": "Connect competition information to existing guides, Directory and social channels."
              },
              {
                "title": "Maintenance & Flow",
                "text": "A simple process to update the guide and keep the monthly posting rhythm consistent."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Operating principles",
            "text": "Use official sources for dates and details. Keep the monthly rhythm light and repeatable. Link everything back to the Directory and relevant guides.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term objective",
            "text": "A reliable competitions resource that supports students and coaches while continuously generating useful content and audience engagement.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 4,
        "name": "Rescue Teams",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Rescue Teams Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Purpose",
            "text": "Develop content around UK search and rescue associations that support extreme sports, showing who they are and what they do.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established",
            "text": "Large internal file on search and rescue teams already held. Articles planned.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Association Profiles",
                "text": "Document who the main search and rescue organisations are and the sports they support."
              },
              {
                "title": "Role & Operations",
                "text": "Explain what they do, how they operate and their relevance to extreme-sports participants."
              },
              {
                "title": "Content Development",
                "text": "Turn the existing file into articles, guides and supporting material."
              },
              {
                "title": "Integration",
                "text": "Link rescue team content into relevant sport guides, Directory pages and future media."
              },
              {
                "title": "Maintenance",
                "text": "Keep information current and expand coverage as new associations or updates arise."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Operating principles",
            "text": "Use official sources. Focus on accurate, useful information that supports safer participation. Link back to Directory and guides.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term objective",
            "text": "Clear, trusted resource that helps people understand the search and rescue teams behind the sports while generating ongoing content.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
  {
    "n": 3,
    "slug": "card-3",
    "title": "Card 3 – Social Media",
    "folders": [
      {
        "n": 1,
        "name": "YouTube",
        "blocks": [
          {
            "kind": "text",
            "text": "Main channel. Primarily scripted and real-life content."
          }
        ]
      },
      {
        "n": 2,
        "name": "Facebook",
        "blocks": [
          {
            "kind": "text",
            "text": "Clips, information and guides. Socialising with clubs and supporting them through promotion."
          }
        ]
      },
      {
        "n": 3,
        "name": "Instagram",
        "blocks": [
          {
            "kind": "text",
            "text": "Shorts. Clipped versions of ESP content and available club content."
          }
        ]
      },
      {
        "n": 4,
        "name": "TikTok",
        "blocks": [
          {
            "kind": "text",
            "text": "Clipping videos and live streaming."
          }
        ]
      },
      {
        "n": 5,
        "name": "X",
        "blocks": [
          {
            "kind": "text",
            "text": "Heavy promotion of clubs."
          }
        ]
      }
    ],
    "after": [
      {
        "kind": "field",
        "label": "Operating rule (all platforms)",
        "text": "Every video, picture and post includes a link to the ESP website at the top of the comments.",
        "tone": "plain"
      },
      {
        "kind": "text",
        "text": "Content is reviews, educational and promotional. The goal is to make it easy for people who want to learn or experience the sports to find ESP."
      }
    ]
  },
  {
    n: 4,
    slug: "card-4",
    title: "Card 4 – Market Sectors",
    folders: f(["Training", "Corporate", "Tailor-Made", "International"]).map((fo) => ({
      ...fo,
      name: CARD_2_BLUEPRINTS[fo.n].name,
      blueprint: CARD_2_BLUEPRINTS[fo.n].blueprint,
    })),
  },
  {
    // Card 5 – Club Visits (added as Card 8, Matthew, 26 Dec 2026; moved to Card 5 in the 26 Dec 2026 reorder). Four blank folders, left empty on purpose.
    // The folders have no names of their own, so each shows only its "Folder 1" to "Folder 4" label.
    n: 5,
    slug: "card-5",
    title: "Card 5 – Club Visits",
    folders: f(["", "", "", ""]),
  },
  {
    "n": 6,
    "slug": "card-6",
    "title": "Card 6 – Media",
    "folders": [
      {
        "n": 1,
        "name": "Promotions",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Promotions",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Lead",
            "text": "ESP Promoter",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Build ESP’s reputation, audience and club relationships through visits, reviews, promotional content and social media.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established approach",
            "text": "Founder initially works as ESP Promoter. Personal club visits. Mobile-phone recording. Genuine written and video reviews. Publish to social, YouTube, Google, Directory, guides, blogs and vlogs.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Club Visits & Networking",
                "text": "Repeatable process for visiting clubs, meeting people and building relationships."
              },
              {
                "title": "Reviews & Recording",
                "text": "Consistent method for capturing genuine experiences and producing written + video reviews."
              },
              {
                "title": "Social Media & YouTube",
                "text": "Regular publishing schedule across platforms. Focus on quality and consistency."
              },
              {
                "title": "Website & Search Presence",
                "text": "Add reviews and supporting content to existing Directory, guides, blogs and Google."
              },
              {
                "title": "Growth & Scalability",
                "text": "Systems and hand-off so future promoters and reviewers can take over visits and production, without the founder as a permanent bottleneck."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "Recognised promotional agency with growing audience, strong club relationships and a library of genuine extreme-sports content.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 2,
        "name": "Events",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Events & Productions",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Lead",
            "text": "ESP Promoter",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Organise multi-club events and professional filming that make advertising more affordable while generating promotional content for ESP and participating businesses.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established model",
            "text": "ESP organises and coordinates. Clubs participate in shared events (including club-vs-club). Businesses share filming costs. Self-employed videographers paid per event (not employed by ESP). Footage shared. All parties promote through own channels for cross-traffic.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Event Development",
                "text": "Plan and structure multi-club events and challenges."
              },
              {
                "title": "Club Participation",
                "text": "Recruit and coordinate clubs into shared promotional events."
              },
              {
                "title": "Videographer Management",
                "text": "Coordinate self-employed videographers on a per-event basis."
              },
              {
                "title": "Content Production & Promotion",
                "text": "Manage shared footage, usage agreements and distribution across channels."
              },
              {
                "title": "Growth & Scalability",
                "text": "Repeatable system expandable across sports, locations and countries. Flexible workforce, no unnecessary permanent costs."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "ESP as multi-club event and media organiser making professional advertising accessible while creating shared promotional value and revenue.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 3,
        "name": "Scripts",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Media Scripts",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Create an organised library of original video scripts, concepts and presentation styles for ESP’s promotional, educational, entertainment and event content.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Video styles",
            "text": "Presenter-led, Documentary, Interviews, Action-led, Educational, Entertainment, Reviews, Short-form social, Long-form YouTube.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Reviews & Club Features",
                "text": "Scripts and formats for genuine club visits and reviews."
              },
              {
                "title": "Educational & How-To Content",
                "text": "Structured scripts for training, progression and safety topics."
              },
              {
                "title": "Equipment & Product Content",
                "text": "Scripts for product features, comparisons and partner items."
              },
              {
                "title": "Competitions & Entertainment",
                "text": "Formats for events, challenges and engaging entertainment pieces."
              },
              {
                "title": "Promotional & Documentary Content",
                "text": "Scripts for brand, event and longer-form documentary-style pieces."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "Reusable ESP script library supporting consistent, recognisable and scalable media production usable by presenters, videographers, clubs and media personnel.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 4,
        "name": "Network",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Personnel & Content Network",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Department",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Build a connected network of coaches, instructors, clubs and professionals, supported by a private searchable CV database and long-term content relationships.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established model",
            "text": "Personal meetings during visits and events. Collect contacts and basic CVs. Upload and organise in private HQ. Searchable by speciality and experience. Develop relationships for bookings, filming and collaboration. Create educational content with permission. Build connections across sports and locations.",
            "tone": "box"
          },
          {
            "kind": "list",
            "heading": "ESP Network Flywheel",
            "items": [
              "Visit clubs and meet people.",
              "Add contacts and CVs to HQ.",
              "Develop relationships and content opportunities.",
              "Create and publish reviews, videos and educational material.",
              "Encourage sharing by clubs and coaches.",
              "Generate exposure and website traffic.",
              "Direct audiences back to Directory and Shop.",
              "Use growing network for further opportunities and content."
            ]
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Coach & Personnel Database",
                "text": "Searchable private CV records by speciality and experience."
              },
              {
                "title": "Relationships & Networking",
                "text": "Ongoing relationship development from visits and events."
              },
              {
                "title": "Content Collaboration",
                "text": "Joint content creation with clear permissions."
              },
              {
                "title": "Educational Content",
                "text": "Co-created educational material with links back to Directory and Shop."
              },
              {
                "title": "Network Growth & Traffic Flywheel",
                "text": "Systems so future staff can manage contacts, CVs and relationships independently."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "Connected extreme-sports network that continuously creates opportunities, content, exposure, traffic and future business for ESP.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
  {
    "n": 7,
    "slug": "card-7",
    "title": "Card 7 – Software",
    "intro": [
      {
        "kind": "text",
        "text": "Future goal. Build starts next year. Must be designed from the ground up with the end game in view: a global Extreme Sports Directory. First of its kind. Inspiration: the Airbnb of these sports internationally."
      }
    ],
    "folders": [
      {
        "n": 1,
        "name": "App",
        "blocks": [
          {
            "kind": "text",
            "text": "Full Extreme Sports Directory app. Built from zero with global scale in mind. Customers pay the match fee (not the clubs), so advertising clubs remains free and more appealing."
          }
        ]
      },
      {
        "n": 2,
        "name": "Directory",
        "blocks": [
          {
            "kind": "text",
            "text": "Core directory listing clubs and training facilities. Expands the current UK model. Free for clubs to be listed. Partners (clubs and businesses) taken seriously."
          }
        ]
      },
      {
        "n": 3,
        "name": "International",
        "blocks": [
          {
            "kind": "text",
            "text": "Global expansion of the directory model. List clubs worldwide using the same customer-pays, free-to-advertise approach."
          }
        ]
      },
      {
        "n": 4,
        "name": "Partners",
        "blocks": [
          {
            "kind": "text",
            "text": "Clubs and businesses advertised on the platform. Free listing model (customers pay the fee) to make partnership attractive. No commission negotiation required with clubs."
          }
        ]
      }
    ],
    "after": [
      {
        "kind": "bullets",
        "heading": "Core principles",
        "items": [
          "Customer pays the fee.",
          "Free for clubs to be listed and promoted.",
          "Built from the ground up for global scale.",
          "Partners treated as central to the model."
        ]
      }
    ]
  },
  {
    "n": 8,
    "slug": "card-8",
    "title": "Card 8 – Shop",
    "folders": [
      {
        "n": 1,
        "name": "Clothing Brand",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Clothing Brand",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Develop and grow the ESP clothing brand using the existing print-on-demand model.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established",
            "text": "Print-on-demand already in place, with no stock, warehouse or high overheads. Shop already live on the website.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Brand Development",
                "text": "Strengthen identity as an extension of the extreme-sports brand. Consistent visuals. Relevant collections."
              },
              {
                "title": "Products & Collections",
                "text": "Incremental releases on existing POD. Core items first. Themed collections tied to sports/guides."
              },
              {
                "title": "Marketing & Sales",
                "text": "Optimise existing website shop. Use planned social/content. Track sources."
              },
              {
                "title": "Print-on-Demand Operations",
                "text": "Refine supplier performance. Simple tracking of orders and popular items. Lightweight design process."
              },
              {
                "title": "Scalability",
                "text": "Clothing Operations role. Capacity triggers based on order volume. Automation for status and reporting."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "Recognisable brand generating revenue without stockholding or traditional retail.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 2,
        "name": "Affiliate Marketing",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Affiliate Marketing",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Develop a scalable affiliate operation connecting audience with relevant products and services.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established",
            "text": "Joined Awin. Applications on hold until 1,000 followers. Audience growth is immediate priority.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Affiliate Development",
                "text": "Complete preparation for launch. Maintain Awin relationship. Document activation process."
              },
              {
                "title": "Product Selection",
                "text": "Categories aligned with 17 sports. Shortlist merchants ready for when the threshold is met. No stock or fulfilment."
              },
              {
                "title": "Marketing & Promotion",
                "text": "Natural placement in existing guides and pages. Clear disclosure. Track interest."
              },
              {
                "title": "Sales & Tracking",
                "text": "Use Awin reporting. Internal log by page and sport. Monthly review."
              },
              {
                "title": "Scalability",
                "text": "Affiliate Coordinator role. Triggers based on revenue and volume. Expansion only after core is stable."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "A growing affiliate revenue stream across the Sports Directory.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 3,
        "name": "Platforms",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Sales Platforms",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Build a scalable multi-platform online sales operation for equipment and products relevant to the directory.",
            "tone": "plain"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Platform Selection",
                "text": "Compare low-overhead options supporting dropship or platform-fulfilled models. Evaluate fees, fulfilment, website connection."
              },
              {
                "title": "Website Integration",
                "text": "Connect platforms to the existing website as additional channels. Keep control of the customer journey."
              },
              {
                "title": "Product Listings",
                "text": "Centralised data for equipment across sports. Suppliers handle fulfilment. Start limited."
              },
              {
                "title": "Sales Management",
                "text": "Platform-native payments and reporting. Simple internal tracking. Clear rules so issues stay with the supplier or platform."
              },
              {
                "title": "Scalability",
                "text": "Platforms Coordinator role. Triggers based on volume and number of platforms. Automation for sync and reporting."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "Multi-platform sales without stockholding, warehousing or traditional retail.",
            "tone": "callout"
          }
        ]
      },
      {
        "n": 4,
        "name": "Partnerships",
        "blocks": [
          {
            "kind": "field",
            "label": "Operation",
            "text": "ESP Commercial Partnerships",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Objective",
            "text": "Build a network of commercial partnerships expanding product offering and creating revenue.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Established",
            "text": "Businesses already listed in the Sports Directory. Existing relationships as opportunities. Potential partners include Go Outdoors and specialist retailers, offering equipment without holding stock.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Partner Identification",
                "text": "Start with directory businesses. Prioritise referral, affiliate and external fulfilment models."
              },
              {
                "title": "Relationship Development",
                "text": "Use directory listings as the starting point. Outline mutual benefits. Track stages."
              },
              {
                "title": "Partnership Agreements",
                "text": "Simple referral, affiliate or sales terms. Partner handles fulfilment. Manageable by coordinator."
              },
              {
                "title": "Product Promotion",
                "text": "Integrate into website, guides and media. Clear disclosure. Track performance."
              },
              {
                "title": "Scalability",
                "text": "Partnerships Coordinator role. Triggers based on number of partners and revenue. Path to dedicated management when justified."
              }
            ]
          },
          {
            "kind": "field",
            "label": "End goal",
            "text": "A strong partner network offering products across the directory and generating sustainable revenue.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
];

export const findEmptyCard = (slug: string) => HQ_EMPTY_CARDS.find((c) => c.slug === slug);
