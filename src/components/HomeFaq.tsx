import { SITE_NAME, SITE_URL, ENQUIRY_EMAIL, absoluteUrl } from "@/lib/site";

type Faq = { question: string; answer: string };

// Compact homepage FAQ (preview, 25 Dec 2026). Guide and sport counts verified in the repo:
// 130 published guides in content/guides (the _template.md file is never published, and none are drafts),
// covering the 17 sports listed in src/data/sports.ts.
export const HOME_FAQS: Faq[] = [
  {
    question: "Are the ESP sport guides free to read?",
    answer: "Yes. All 130 guides across 17 sports are free to read with no sign-up or paywall.",
  },
  {
    question: "Why use ESP instead of searching governing-body directories myself?",
    answer:
      "Governing bodies list raw contact details; ESP saves hours of chasing by vetting accredited clubs, checking live availability, and organising qualifications, dates, equipment, and group logistics for you.",
  },
  {
    question: "Is the £19.99 per person match fee refundable?",
    answer:
      "Yes. If we do not match you with a suitable club or coach within 14 days, you receive a full 100% refund.",
  },
  {
    question: "Does the £19.99 match fee include the club's lesson or course cost?",
    answer:
      "No. The £19.99 per person fee covers our coach-matching and logistics service; you pay the club or coach directly for your training, qualification, or activity.",
  },
];

// Structured data for the homepage. Social profile links were removed from the site
// (Matthew, 22 Dec 2026), so no sameAs list is included. No address: sole trader.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "ESP",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/brand/esp-logo-white-bg.jpg"),
      },
      email: ENQUIRY_EMAIL,
      description:
        "Extreme Sports Promotions matches people with professional extreme sports coaches across the UK. All 130 of our extreme sports guides are free to read, with no sign-up or paywall. Our £19.99 per person match fee covers coach matching, vetting, and organising qualifications or group trips, backed by a full 14-day refund if we do not match you.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer enquiries",
        email: ENQUIRY_EMAIL,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      mainEntity: HOME_FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ],
};

export default function HomeFaq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-28 border-t border-[#1A1A1A]/10 bg-[#F7F7F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">FAQ</p>
          <h2 id="faq-heading" className="font-display mt-1.5 text-2xl font-bold text-[#1A1A1A] sm:text-3xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
          {HOME_FAQS.map((f) => (
            <details
              key={f.question}
              className="group min-w-0 self-start rounded-xl border border-[#1A1A1A]/10 bg-white open:border-[#0E2141]/25"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-[#0E2141] sm:px-5 sm:text-base [&::-webkit-details-marker]:hidden">
                <span>{f.question}</span>
                <span
                  className="shrink-0 text-lg leading-none text-[#0E2141]/60 transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-[#1A1A1A]/70 sm:px-5 sm:text-[15px]">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
