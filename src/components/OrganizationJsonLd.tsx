import { SITE_NAME, SITE_URL, ENQUIRY_EMAIL, absoluteUrl } from "@/lib/site";

// Invisible Organization structured data for the homepage (preview, 25 Dec 2026).
// Sole trader: no address and no company number. Social profile links were removed from the
// site (Matthew, 22 Dec 2026), so no sameAs list is included.
const organizationData = {
  "@context": "https://schema.org",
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
};

export default function OrganizationJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData).replace(/</g, "\\u003c") }}
    />
  );
}
