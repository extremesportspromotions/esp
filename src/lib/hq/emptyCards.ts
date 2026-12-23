/**
 * Cards 2 to 7 on the private HQ (Matthew's HQ card plan, 16 Dec 2026:
 * "build the cards and in those cards the sections only. Leave these slots open and empty").
 * Cards 2 to 7 hold Matthew's plans from his "ESP – CARD 2: BOOKINGS" to "ESP – CARD 7: SOFTWARE" PDFs (23 Dec 2026).
 * Folder 2 of Card 2 is labelled "Corporate" (it was "Cooperate" before).
 * Folder 3 of Card 2 is labelled "Tailor-Made" in British English (Matthew's PDF wrote "Taylor Made").
 * Folder labels "Clothing Brand", "Affiliate Marketing" and "TikTok" follow the PDFs (were "Clothing brand",
 * "Affiliate marketing" and "Tiktok"). Folder anchors use the folder number, so renames change no links.
 * Copy rewritten in clear, everyday British English, talking straight to Matthew, as his living vision board (23 Dec 2026: "in clear English fix my hq").
 * Every idea, plan and fact from the PDFs is kept: the numbered steps, how the network grows (Card 4), the review layout (Card 5),
 * the rule for all platforms (Card 6) and the card intro plus core principles (Card 7).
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
/** A block of plan text for Matthew's Cards 3 to 7. */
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
      objective: "Build a booking team for individuals who want experience days or professional training. Make it profitable and able to grow.",
      commercial: "£19.99 per person. Groups bring in more money. Aim for plenty of bookings, handled quickly and profitably.",
      sections: [
        { title: "What it's for", text: "A team that runs itself. It finds and books individual experience days and full courses, using the website, directory and guides we already have." },
        { title: "Who it's for", text: "Individuals booking an experience day or a qualification, and small private groups. Use the public guides and listings we already have." },
        { title: "Finding customers", text: "Turn visitors from the directory, guides and price pages into bookings. Watch the form and inbox to see which sports people ask for most." },
        { title: "Winning the booking", text: "Reply with a clear message confirming the £19.99 fee and the 14-day guarantee. Introduce a coach quickly. Follow up lightly. Simple enough for a coordinator to run." },
        { title: "Growing it", text: "Bring in a Booking Coordinator, with a written handover. Report every week on how many bookings come in and how many go ahead. Take on more staff when bookings grow." },
      ],
      endGoal: "The team finds and manages bookings on its own.",
    },
  },
  2: {
    name: "Corporate",
    blueprint: {
      department: "ESP Corporate Bookings",
      objective: "Build a booking team for groups and companies. Make it profitable and able to grow.",
      commercial: "£19.99 per person. Bigger groups bring in more money. Focus on winning group bookings and running them smoothly.",
      sections: [
        { title: "What it's for", text: "A separate team for company and group bookings, using what we already have." },
        { title: "Who it's for", text: "Companies, event organisers, party planners and sports teams. Use the public pages we already have." },
        { title: "Finding customers", text: "Turn existing visitors into bookings. Spot and flag enquiries from groups or companies." },
        { title: "Winning the booking", text: "Send a clear group reply showing the total fee. Deal with one contact. Match them with a coach quickly. Follow up lightly." },
        { title: "Growing it", text: "Bring in a Group Booking Coordinator, with a written checklist. Report every week on groups and how many people booked. Take on more staff when bookings grow." },
      ],
      endGoal: "A group and company booking team that grows without the founder needing to run it every day.",
    },
  },
  3: {
    name: "Tailor-Made",
    blueprint: {
      department: "ESP Bespoke Bookings",
      objective: "Build a booking team for experiences and packages designed around each customer. Make it profitable and able to grow.",
      commercial: "£19.99 per person. Bigger packages, or packages with several parts, bring in more money.",
      sections: [
        { title: "What it's for", text: "A team for experiences designed around the customer, using the network we already have." },
        { title: "What customers ask for", text: "Custom mixes, more than one sport, unusual timings or a special focus. Use the listings we already have." },
        { title: "Finding customers", text: "Spot and flag unusual requests that come in through the current system." },
        { title: "Planning and selling the package", text: "Work out what the customer wants, line up providers from the network, give a clear total price, take the fee, then hand over." },
        { title: "Growing it", text: "Bring in a Bespoke Booking Coordinator, with a written checklist. Report on enquiries and how many become bookings. Take on more staff when work grows." },
      ],
      endGoal: "A team that runs itself, designing experiences around what people ask for, and able to grow across the UK and abroad.",
    },
  },
  4: {
    name: "International",
    blueprint: {
      department: "ESP International Bookings",
      objective: "Build a booking team for experiences and training around the world. Make it profitable and able to grow.",
      commercial: "£19.99 per person, for individuals, groups and adventure packages.",
      sections: [
        { title: "What it's for", text: "A separate international team for future growth, apart from the UK side." },
        { title: "Where", text: "English-speaking countries or popular tourist destinations, UK customers travelling abroad, and customers from overseas. Use existing information as a guide only." },
        { title: "Finding customers", text: "Flag enquiries that mention going abroad. Keep track of demand." },
        { title: "Making the booking", text: "Work out what they need, find providers, note currency, payment and travel details, take the fee, then introduce them." },
        { title: "Growing it", text: "Bring in an International Booking Coordinator, with a checklist that includes currency steps. Report on countries and how many enquiries become bookings. Look for jobs that can be automated." },
      ],
      endGoal: "An international team that runs itself, organising experiences worldwide and growing into more countries.",
    },
  },
};

export const HQ_EMPTY_CARDS: HqEmptyCard[] = [
  {
    n: 2,
    slug: "card-2",
    title: "Card 2 – Bookings",
    folders: f(["Training", "Corporate", "Tailor-Made", "International"]).map((fo) => ({
      ...fo,
      name: CARD_2_BLUEPRINTS[fo.n].name,
      blueprint: CARD_2_BLUEPRINTS[fo.n].blueprint,
    })),
  },
  {
    "n": 3,
    "slug": "card-3",
    "title": "Card 3 – Shop",
    "folders": [
      {
        "n": 1,
        "name": "Clothing Brand",
        "blocks": [
          {
            "kind": "field",
            "label": "Name",
            "text": "ESP Clothing Brand",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Grow the ESP clothing brand using print-on-demand. Each item is only made when someone orders it.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "Print-on-demand is already set up. No stock, no warehouse and low costs. The shop is already live on the website.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Building the brand",
                "text": "Make the clothing feel part of the extreme-sports brand. Keep the look consistent. Release collections that suit it."
              },
              {
                "title": "Products and collections",
                "text": "Add new items a few at a time. Start with the core items. Then add themed collections linked to sports and guides."
              },
              {
                "title": "Marketing and sales",
                "text": "Improve the shop on the website. Use the planned social media and content. Track where sales come from."
              },
              {
                "title": "Print-on-demand",
                "text": "Get better service from the supplier. Keep a simple record of orders and popular items. Keep design simple."
              },
              {
                "title": "Growing it",
                "text": "Bring in someone to run clothing orders once sales pick up. Automate order updates and reports."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A well-known brand that makes money without holding stock or running a traditional shop.",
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
            "label": "Name",
            "text": "ESP Affiliate Marketing",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Earn commission by pointing your audience to products and services that suit them, and grow it over time.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "You've joined Awin. Applications are on hold until you reach 1,000 followers. Growing the audience comes first.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Getting ready",
                "text": "Finish preparing for launch. Keep up the relationship with Awin. Write down the steps for going live."
              },
              {
                "title": "Choosing products",
                "text": "Pick product types that fit the 17 sports. Shortlist shops to approach once you reach 1,000 followers. No stock and nothing to send out."
              },
              {
                "title": "Promotion",
                "text": "Place products naturally in existing guides and pages. Say clearly when a link earns commission. Track interest."
              },
              {
                "title": "Sales and tracking",
                "text": "Use Awin's reports. Keep your own record by page and sport. Review it every month."
              },
              {
                "title": "Growing it",
                "text": "Bring in an Affiliate Coordinator once earnings and sales grow. Only expand once the basics work well."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A growing affiliate income across the Sports Directory.",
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
            "label": "Name",
            "text": "ESP Sales Platforms",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Sell extreme-sports kit on other online selling sites, without holding any stock yourself.",
            "tone": "plain"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Choosing platforms",
                "text": "Compare low-cost sites where the supplier or the site sends out the orders. Check fees, delivery and how they link to your website."
              },
              {
                "title": "Linking to the website",
                "text": "Link the platforms to your website as extra places to sell. Keep control of how customers buy."
              },
              {
                "title": "Product listings",
                "text": "Keep one set of kit details for all sports. Suppliers send out the orders. Start small."
              },
              {
                "title": "Managing sales",
                "text": "Use each platform's own payments and reports. Keep simple records yourself. Set clear rules so problems stay with the supplier or platform."
              },
              {
                "title": "Growing it",
                "text": "Bring in a Platforms Coordinator as sales and the number of platforms grow. Automate updates and reports."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "Sales on several platforms, with no stock, no warehouse and no traditional shop.",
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
            "label": "Name",
            "text": "ESP Commercial Partnerships",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Build a network of business partners that adds more products and brings in money.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "Businesses are already listed in the Sports Directory, and your existing relationships could become partnerships. Possible partners include Go Outdoors and specialist retailers. You can offer equipment without holding stock.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Finding partners",
                "text": "Start with businesses in the directory. Focus on deals where you earn a referral fee or commission, or where the partner sends out the orders."
              },
              {
                "title": "Building relationships",
                "text": "Start from the directory listings. Explain what both sides gain. Keep track of progress."
              },
              {
                "title": "Agreements",
                "text": "Agree simple referral, commission or sales terms. The partner sends out the orders. Easy for a coordinator to manage."
              },
              {
                "title": "Promoting products",
                "text": "Add partner products to the website, guides and media. Say clearly when a link is paid or earns commission. Track results."
              },
              {
                "title": "Growing it",
                "text": "Bring in a Partnerships Coordinator as partners and income grow. Move to a dedicated manager when it's worth it."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A strong network of partners offering products across the directory and bringing in steady income.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
  {
    "n": 4,
    "slug": "card-4",
    "title": "Card 4 – Media",
    "folders": [
      {
        "n": 1,
        "name": "Promotions",
        "blocks": [
          {
            "kind": "field",
            "label": "Name",
            "text": "ESP Promotions",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Led by",
            "text": "ESP Promoter",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Build ESP's reputation, audience and club relationships through visits, reviews, promotional content and social media.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "At first, you work as the ESP Promoter. You visit clubs in person and film on your phone. You write honest reviews and film them. You share them on social media, YouTube, Google, the Directory, guides, blogs and vlogs.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Club visits and networking",
                "text": "A simple, repeatable way to visit clubs, meet people and build relationships."
              },
              {
                "title": "Reviews and filming",
                "text": "A consistent way to capture real experiences and turn them into written and video reviews."
              },
              {
                "title": "Social media and YouTube",
                "text": "Post regularly across platforms. Focus on quality and consistency."
              },
              {
                "title": "Website and search",
                "text": "Add reviews and supporting content to the Directory, guides, blogs and Google."
              },
              {
                "title": "Growing it",
                "text": "Set up systems and handovers so future promoters and reviewers can take over visits and filming. That way, growth doesn't all depend on you."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A well-known promotions agency with a growing audience, strong club relationships and a library of honest extreme-sports content.",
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
            "label": "Name",
            "text": "ESP Events & Productions",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Led by",
            "text": "ESP Promoter",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Run events with several clubs, with professional filming. Advertising costs clubs less, and ESP and the businesses taking part get promotional content.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "ESP organises and coordinates. Clubs take part in shared events, including club-versus-club. Businesses share the filming costs. Self-employed videographers are paid per event and aren't employed by ESP. The footage is shared. Everyone promotes it on their own channels, so visitors move between them.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Planning events",
                "text": "Plan and structure events and challenges with several clubs."
              },
              {
                "title": "Getting clubs involved",
                "text": "Invite clubs and organise them into shared promotional events."
              },
              {
                "title": "Videographers",
                "text": "Organise self-employed videographers, paid per event."
              },
              {
                "title": "Content and promotion",
                "text": "Manage the shared footage, agreements on how it can be used, and sharing it across channels."
              },
              {
                "title": "Growing it",
                "text": "A repeatable system that can grow across sports, places and countries. Use flexible workers and avoid unnecessary permanent costs."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "ESP becomes the organiser of multi-club events and media, making professional advertising affordable and creating shared promotion and income.",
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
            "label": "Name",
            "text": "ESP Media Scripts",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Build an organised library of original video scripts, ideas and presentation styles for ESP's promotional, educational, entertainment and event content.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Video styles",
            "text": "Presenter-led, documentary, interviews, action-led, educational, entertainment, reviews, short social clips and long YouTube videos.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Reviews and club features",
                "text": "Scripts and formats for real club visits and reviews."
              },
              {
                "title": "Educational and how-to",
                "text": "Clear scripts for training, progression and safety topics."
              },
              {
                "title": "Equipment and products",
                "text": "Scripts for product features, comparisons and partner items."
              },
              {
                "title": "Competitions and entertainment",
                "text": "Formats for events, challenges and fun entertainment pieces."
              },
              {
                "title": "Promotional and documentary",
                "text": "Scripts for brand, event and longer documentary-style pieces."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A reusable ESP script library that keeps your media consistent and recognisable as it grows. Presenters, videographers, clubs and media staff can all use it.",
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
            "label": "Name",
            "text": "ESP Personnel & Content Network",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Media",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Build a connected network of coaches, instructors, clubs and professionals, backed by a private, searchable CV database and long-term content relationships.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "Meet people in person during visits and events. Collect contacts and basic CVs. Upload and organise them in private HQ, where you can search by speciality and experience. Build relationships for bookings, filming and working together. Make educational content with permission. Build connections across sports and places.",
            "tone": "box"
          },
          {
            "kind": "list",
            "heading": "How it works",
            "items": [
              "Visit clubs and meet people.",
              "Add contacts and CVs to HQ.",
              "Build relationships and find chances to make content.",
              "Make and publish reviews, videos and educational material.",
              "Encourage clubs and coaches to share it.",
              "Gain exposure and website traffic.",
              "Send audiences back to the Directory and Shop.",
              "Use the growing network for more opportunities and content."
            ]
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Coach and staff database",
                "text": "Private CV records you can search by speciality and experience."
              },
              {
                "title": "Relationships and networking",
                "text": "Keep building relationships from visits and events."
              },
              {
                "title": "Making content together",
                "text": "Create content jointly, with clear permissions."
              },
              {
                "title": "Educational content",
                "text": "Educational material made together, with links back to the Directory and Shop."
              },
              {
                "title": "Growing the network",
                "text": "Set up systems so future staff can manage contacts, CVs and relationships on their own."
              }
            ]
          },
          {
            "kind": "field",
            "label": "Where we're heading",
            "text": "A connected extreme-sports network that keeps creating opportunities, content, exposure, traffic and future business for ESP.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
  {
    "n": 5,
    "slug": "card-5",
    "title": "Card 5 – Information Centre",
    "folders": [
      {
        "n": 1,
        "name": "Training",
        "blocks": [
          {
            "kind": "field",
            "label": "Name",
            "text": "ESP Training Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Turn ESP's existing 130+ sports guides into a full UK training and education resource for students, coaches and clubs.",
            "tone": "plain"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Training guides and education",
                "text": "Keep and expand the existing guides: beginner information, skills, techniques, progression, training routes and preparation. Add advice for students starting each sport."
              },
              {
                "title": "Qualifications and careers",
                "text": "Coaching qualifications, instructor and professional routes, training providers, recognised courses and career opportunities. Cover the path from beginner to qualified instructor."
              },
              {
                "title": "UK laws, safety and regulations",
                "text": "UK laws for each sport, safety requirements and responsibilities, licensing, permissions and operating requirements, and national and local regulations. Make clear what the law requires and what is just recommended good practice."
              },
              {
                "title": "Governing bodies and standards",
                "text": "Recognised governing bodies, official rules, standards and guidance, and membership and qualification requirements. Link to official resources. Update when guidance changes."
              },
              {
                "title": "Keeping information up to date",
                "text": "Check existing guides for accuracy and find missing information. Keep it current and use reliable, official sources. Grow the education library across all sports."
              }
            ]
          },
          {
            "kind": "field",
            "label": "How we work",
            "text": "Put UK information and law first. Use governing bodies and official sources. Say clearly when information only applies to a certain country or region. Check the date on information that can change. Never present general guidance as a replacement for professional instruction or official requirements.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term goal",
            "text": "A trusted extreme-sports education centre, kept up to date, that helps people understand a sport before trying it, progress safely through training, and find the right qualifications and coaching.",
            "tone": "callout",
            "more": [
              "Build on the existing guides. Check what's there before creating anything new. Put accuracy, UK compliance and useful links to official sources first. Improve, expand and maintain one central information resource."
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
            "label": "Name",
            "text": "ESP Reviews Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Build and maintain a library of honest club and experience reviews, to help students and coaches choose the right places to train.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "Reviews are captured during your personal club visits, as written reviews and videos. They're published on the website, Directory, guides and social channels.",
            "tone": "box"
          },
          {
            "kind": "bullets",
            "heading": "Review layout (Sports Directory Agency)",
            "items": [
              "During visits: film your own video, take your own photos and write your own reviews.",
              "The front of the card looks like an advert (photos, short description, prices), like Airbnb.",
              "Opening the card shows the full written review and video.",
              "These homemade articles from the guides section will be reused on the future Sports Directory Agency website, and later the app."
            ]
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Club reviews",
                "text": "Honest written and video reviews of training facilities and clubs across the sports."
              },
              {
                "title": "Experience reviews",
                "text": "First-hand accounts of experience days and training sessions."
              },
              {
                "title": "Review standards",
                "text": "Clear rules for accuracy, balance and usefulness, plus permission and disclosure rules."
              },
              {
                "title": "Publishing",
                "text": "Add reviews to existing Directory listings, guides and search results."
              },
              {
                "title": "Keeping reviews fresh",
                "text": "A process for updating older reviews and covering more places as more visits happen."
              }
            ]
          },
          {
            "kind": "field",
            "label": "How we work",
            "text": "Keep reviews honest and based on real visits. Link back to the Directory and relevant guides. Make clear what is personal experience and what is an official standard.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term goal",
            "text": "A trusted review resource that helps students and coaches make informed choices and strengthens club relationships. The same card layout becomes the main listing design for the global directory (Card 7).",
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
            "label": "Name",
            "text": "ESP Competitions Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Keep a central guide to competitions and championships across the sports, and post every month so content keeps flowing.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "All competitions are already listed in the guides. Monthly social posts cover the following month's events. Links and videos are shared to create content and help people learn.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Yearly competitions guide",
                "text": "Keep one central guide covering competitions and championships across the sports throughout the year."
              },
              {
                "title": "Monthly preview posts",
                "text": "Post a monthly overview of the competitions coming up the following month."
              },
              {
                "title": "Links and videos",
                "text": "Share official links and videos from championships to create content and help others learn."
              },
              {
                "title": "Linking it together",
                "text": "Connect competition information to existing guides, the Directory and social channels."
              },
              {
                "title": "Keeping it going",
                "text": "A simple process to update the guide and keep the monthly posts consistent."
              }
            ]
          },
          {
            "kind": "field",
            "label": "How we work",
            "text": "Use official sources for dates and details. Keep the monthly posts light and easy to repeat. Link everything back to the Directory and relevant guides.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term goal",
            "text": "A reliable competitions resource that helps students and coaches, while steadily creating useful content and keeping the audience engaged.",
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
            "label": "Name",
            "text": "ESP Rescue Teams Information",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Part of",
            "text": "Information Centre",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Goal",
            "text": "Create content about the UK search and rescue organisations that support extreme sports, showing who they are and what they do.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Already in place",
            "text": "You already have a large internal file on search and rescue teams. Articles are planned.",
            "tone": "box"
          },
          {
            "kind": "steps",
            "items": [
              {
                "title": "Organisation profiles",
                "text": "Set out who the main search and rescue organisations are and which sports they support."
              },
              {
                "title": "What they do",
                "text": "Explain what they do, how they operate and why they matter to people who do extreme sports."
              },
              {
                "title": "Creating content",
                "text": "Turn the existing file into articles, guides and supporting material."
              },
              {
                "title": "Linking it in",
                "text": "Link rescue team content into relevant sport guides, Directory pages and future media."
              },
              {
                "title": "Keeping it current",
                "text": "Keep information up to date. Cover more organisations as new ones or updates come along."
              }
            ]
          },
          {
            "kind": "field",
            "label": "How we work",
            "text": "Use official sources. Focus on accurate, useful information that supports safer participation. Link back to the Directory and guides.",
            "tone": "plain"
          },
          {
            "kind": "field",
            "label": "Long-term goal",
            "text": "A clear, trusted resource that helps people understand the search and rescue teams behind the sports, while steadily creating content.",
            "tone": "callout"
          }
        ]
      }
    ]
  },
  {
    "n": 6,
    "slug": "card-6",
    "title": "Card 6 – Social Media",
    "folders": [
      {
        "n": 1,
        "name": "YouTube",
        "blocks": [
          {
            "kind": "text",
            "text": "Your main channel. Mostly scripted videos and real-life footage."
          }
        ]
      },
      {
        "n": 2,
        "name": "Facebook",
        "blocks": [
          {
            "kind": "text",
            "text": "Clips, information and guides. Connect with clubs and support them by promoting them."
          }
        ]
      },
      {
        "n": 3,
        "name": "Instagram",
        "blocks": [
          {
            "kind": "text",
            "text": "Short videos. Clipped versions of ESP content and club content you're allowed to use."
          }
        ]
      },
      {
        "n": 4,
        "name": "TikTok",
        "blocks": [
          {
            "kind": "text",
            "text": "Clipped videos and live streaming."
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
        "label": "Rule for all platforms",
        "text": "Every video, picture and post includes a link to the ESP website at the top of the comments.",
        "tone": "plain"
      },
      {
        "kind": "text",
        "text": "Content is reviews, educational and promotional. The aim is to make it easy for people who want to learn or try the sports to find ESP."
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
        "text": "A future goal. Building starts next year. Design it from the start with the end in mind: a global Extreme Sports Directory, the first of its kind. The inspiration is to be the Airbnb of these sports, internationally."
      }
    ],
    "folders": [
      {
        "n": 1,
        "name": "App",
        "blocks": [
          {
            "kind": "text",
            "text": "A full Extreme Sports Directory app, built from scratch to work worldwide. Customers pay the match fee, not the clubs, so listing is free for clubs and more appealing to them."
          }
        ]
      },
      {
        "n": 2,
        "name": "Directory",
        "blocks": [
          {
            "kind": "text",
            "text": "The main directory of clubs and training facilities, growing from the current UK version. Free for clubs to be listed. Clubs and businesses that join as partners are treated seriously."
          }
        ]
      },
      {
        "n": 3,
        "name": "International",
        "blocks": [
          {
            "kind": "text",
            "text": "Taking the directory worldwide. List clubs around the world, with customers paying the fee and clubs listing for free."
          }
        ]
      },
      {
        "n": 4,
        "name": "Partners",
        "blocks": [
          {
            "kind": "text",
            "text": "Clubs and businesses advertised on the platform. Listing is free because customers pay the fee, which makes joining attractive. There's no need to negotiate commission with clubs."
          }
        ]
      }
    ],
    "after": [
      {
        "kind": "bullets",
        "heading": "Core principles",
        "items": [
          "The customer pays the fee.",
          "Free for clubs to be listed and promoted.",
          "Built from the start to work worldwide.",
          "Partners are central to how it works."
        ]
      }
    ]
  },
];

export const findEmptyCard = (slug: string) => HQ_EMPTY_CARDS.find((c) => c.slug === slug);
