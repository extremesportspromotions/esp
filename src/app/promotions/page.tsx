import type { Metadata } from "next";
import { ClubApplicationForm } from "@/components/SiteForms";
import { uploadsEnabled } from "@/lib/clubUploads";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";

const title = "Promotions";
const description = "For club owners and coaches: how we'll put your club in front of more people, together.";

export const metadata: Metadata = {
  title: `${title} | Extreme Sports Promotions`,
  description,
  alternates: { canonical: "/promotions" },
  openGraph: { title: `${title} | Extreme Sports Promotions`, description, type: "website", url: "/promotions" },
};

const white = "bg-white";
const grey = "bg-[#F7F7F7]";
const sectionLight = `border-b border-[#1A1A1A]/10 py-12 ${white}`;
const sectionGrey = `border-b border-[#1A1A1A]/10 py-12 ${grey}`;
const wrap = "mx-auto max-w-[1000px] px-6";
const h2 = "mb-5 text-[1.75rem] font-bold leading-tight tracking-tight text-[#0E2141] sm:text-[2rem]";
const p = "mb-3.5 text-[#1A1A1A]/75";
const grid = "mt-6 grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]";

/** Card on a white section: light grey fill, as on /tailored-bookings. */
function Card({ heading, body, onGrey }: { heading: string; body: string; onGrey?: boolean }) {
  return (
    <div className={`rounded-2xl border border-[#1A1A1A]/10 p-6 ${onGrey ? "bg-white shadow-sm" : "bg-[#F7F7F7]"}`}>
      <h3 className="mb-1.5 text-base font-bold text-[#0E2141]">{heading}</h3>
      <p className="text-[#1A1A1A]/75">{body}</p>
    </div>
  );
}

export default function PromotionsPage() {
  return (
    <>
      <TopBar active="promotions" />
      <main id="main" className="flex-1 bg-white leading-relaxed text-[#1A1A1A]">
        <header className="bg-[#0E2141] pt-12 pb-10 text-center text-white">
          <div className={wrap}>
            {/* Same text logo as the top bar of the website, sized to span the banner (Matthew, 23 Dec 2026: "Swap the stag for our logo from the top of our website" and "Make it fit the across the top"). */}
            <div role="img" aria-label="ESP Extreme Sports Promotions logo" className="mx-auto mb-8 w-full max-w-[640px]">
              <svg aria-hidden viewBox="0 0 600 150" className="block h-auto w-full" fill="#FFFFFF" style={{ fontFamily: "inherit" }}>
                <text x="300" y="82" textAnchor="middle" fontSize="92" fontWeight="700" letterSpacing="3">ESP</text>
                <line x1="0" y1="100" x2="600" y2="100" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2" />
                <text x="0" y="138" textLength="600" lengthAdjust="spacing" fontSize="34" fontWeight="600" fillOpacity="0.85">
                  EXTREME SPORTS PROMOTIONS
                </text>
              </svg>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
              For club owners and coaches
            </p>
            <h1 className="mt-2 mb-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">Promotions</h1>
            <p className="mx-auto max-w-[650px] text-base leading-relaxed text-white/85 sm:text-lg">
              How we&apos;ll put your club in front of more people, together.
            </p>
          </div>
        </header>

        <section className={sectionLight}>
          <div className={wrap}>
            <h2 className={h2}>Our vision</h2>
            <p className={p}>
              We want to turn the UK extreme sports scene into a connected, highly visible community. Not just clubs
              posting now and then, but a living network of clubs, coaches and students in short, high-quality episodes
              people actually want to watch.
            </p>
            <p className={p}>
              The goal is simple: more people discovering your club, more students through your door, and a stronger
              presence online for all of us.
            </p>
          </div>
        </section>

        <section id="apply" aria-labelledby="apply-heading" className={`${sectionGrey} scroll-mt-28`}>
          <div className={wrap}>
            <div className="rounded-2xl border border-[#1A1A1A]/10 bg-white p-5 text-left text-[#1A1A1A] shadow-sm sm:p-8">
              <h2 id="apply-heading" className="mb-3 text-[1.5rem] font-bold leading-tight text-[#0E2141] sm:text-[1.75rem]">
                Clubs and coaches: apply to join ESP
              </h2>
              <p className="text-[15px] leading-relaxed text-[#1A1A1A]/80 sm:text-base">
                Run a UK club or coach an extreme sport? Apply here to be listed on ESP or to take part in our promotions videos. We check every
                application by hand, and nothing goes on the site until we have. We&apos;ll be in touch.
              </p>
              <ClubApplicationForm uploads={uploadsEnabled()} />
            </div>
          </div>
        </section>

        <section className={sectionLight}>
          <div className={wrap}>
            <h2 className={h2}>What your club will get</h2>
            <div className={grid}>
              <Card
                heading="Your club on YouTube"
                body="I'll visit your club, train with your coaches and film a short review episode for the ESP series. We'll tag you, so viewers can find you."
              />
              <Card
                heading="Students sent your way"
                body="People come to ESP looking for training. When your club is the right fit, we send them to you."
              />
            </div>
          </div>
        </section>

        <section className={sectionGrey}>
          <div className={wrap}>
            <h2 className={h2}>Next: club vs club challenges</h2>
            <p className={p}>
              Friendly competition makes great videos. We&apos;ll organise episodes with several clubs, built around real
              challenges, light rivalry and fun.
            </p>
            <div className={grid}>
              <Card onGrey heading="Real rivalry" body="Clubs will compete on camera. Viewers pick sides." />
              <Card onGrey heading="Entertainment first" body="Short, punchy episodes people finish and share." />
              <Card onGrey heading="Everyone wins" body="Every club will get exposure and content." />
            </div>
            <p className="mt-6 font-semibold text-[#1A1A1A]">
              Safety first. Every challenge will run within your club&apos;s own safety rules, with your qualified coaches.
            </p>
          </div>
        </section>

        <section className={sectionLight}>
          <div className={wrap}>
            <h2 className={h2}>Videographers and splitting the bill</h2>
            <p className={p}>
              We&apos;ll organise professional videographers. Several clubs will share one shoot, so each pays a share. We&apos;ll
              quote each shoot up front.
            </p>
            <p className="mt-6 mb-3.5 font-semibold text-[#1A1A1A]">Typical UK videographer rates (2026):</p>
            <div className="overflow-x-auto rounded-2xl border border-[#1A1A1A]/10 bg-white">
              <table className="w-full border-collapse text-left text-[#1A1A1A]/80">
                <thead>
                  <tr className="border-b border-[#1A1A1A]/10 bg-[#F7F7F7]">
                    <th scope="col" className="px-5 py-3 font-semibold text-[#0E2141]">Filming day rate</th>
                    <th scope="col" className="px-5 py-3 font-semibold text-[#0E2141]">Typical UK range</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#1A1A1A]/10">
                    <td className="px-5 py-3">Mid-level</td>
                    <td className="px-5 py-3">£400 to £750</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">Experienced</td>
                    <td className="px-5 py-3">£750 to £1,400</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 mb-3.5 text-[#1A1A1A]/75">Editing a short episode: £250 to £700.</p>
            <p className={p}>
              Rates usually cover labour only. Kit and travel can be extra.
            </p>
          </div>
        </section>

        <section className={sectionGrey}>
          <div className={wrap}>
            <h2 className={h2}>Building the network together</h2>
            <ul className="my-4 ml-5 list-disc space-y-1 text-[#1A1A1A]/75 marker:text-[#0E2141]">
              <li>Tagging each other sends viewers between clubs.</li>
              <li>Shared episodes get more views.</li>
              <li>We&apos;ll get to know you and your coaches personally.</li>
            </ul>
          </div>
        </section>

        <section className={sectionLight}>
          <div className={wrap}>
            <h2 className={h2}>Lessons from your coaches</h2>
            <p className={p}>When we visit your club, we&apos;d like to film your coaches showing how it&apos;s done.</p>
            <div className={grid}>
              <Card
                heading="Filmed at your club."
                body="Your coaches show key skills step by step, in short clips we'll film on the day."
              />
              <Card
                heading="A written lesson."
                body="Many of our guides are written as step-by-step lessons, so students know what to expect. Some are shorter overviews."
              />
              <Card
                heading="Then the video."
                body="Each lesson will link to the matching video, so students can read it, then watch it done properly."
              />
            </div>
          </div>
        </section>

        <section className={sectionGrey}>
          <div className={wrap}>
            <h2 className={h2}>The 2027 season plan</h2>
            <p className={p}>From April 2027 we&apos;ll make at least 15 episodes a year across our sports.</p>
            <div className={grid}>
              <Card
                onGrey
                heading="Visits, then filming."
                body="I'll visit and review clubs across the UK, meet coaches and learn how each venue runs, and film the first episodes from April 2027. If your club would like to take part, get in touch."
              />
              <Card
                onGrey
                heading="One headquarters per sport."
                body="Each sport gets one club or venue as its base. Coaches and owners meet there to plan episodes, agree challenges and set the calendar. One base keeps it simple and builds a stronger local network."
              />
              <Card
                onGrey
                heading="Filmed in season."
                body="Episodes are timed to each sport's natural season, when conditions and energy are at their best. That gives clubs and viewers a steady stream of content all year."
              />
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
