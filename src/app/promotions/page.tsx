import type { Metadata } from "next";
import { ClubApplicationForm } from "@/components/SiteForms";
import { uploadsEnabled } from "@/lib/clubUploads";
import Image from "next/image";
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

const card = "rounded-[14px] border border-[#2a2a3a] bg-[#14141c] p-6";
const section = "border-b border-[#2a2a3a] py-12";
const wrap = "mx-auto max-w-[1000px] px-6";
const h2 = "mb-5 text-[1.75rem] font-bold leading-tight text-white sm:text-[2rem]";
const p = "mb-3.5 text-white";
const grid = "mt-6 grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]";

function Card({ heading, body }: { heading: string; body: string }) {
  return (
    <div className={card}>
      <h3 className="mb-1.5 font-semibold text-white">{heading}</h3>
      <p className="text-white">{body}</p>
    </div>
  );
}

export default function PromotionsPage() {
  return (
    <>
      <TopBar active="promotions" />
      <main id="main" className="flex-1 bg-[#0a0a0f] leading-relaxed text-white">
        <header className="border-b border-[#2a2a3a] pt-12 pb-10 text-center">
          <div className={wrap}>
            <Image
              src="/promotions/esp-logo-portrait.webp"
              alt="ESP Extreme Sports Promotions logo"
              width={784}
              height={1108}
              priority
              sizes="(max-width: 640px) 260px, 300px"
              className="mx-auto mb-6 block h-auto max-h-[42svh] w-auto max-w-[260px] sm:max-w-[300px] [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_100%)]"
            />
            <p className="mb-4 inline-block rounded-full bg-[#c0c0c0] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[1.5px] text-black">
              For club owners and coaches
            </p>
            <h1 className="font-display mb-3 text-[2.75rem] leading-tight text-white sm:text-6xl">Promotions</h1>
            <p className="mx-auto max-w-[650px] text-lg text-white sm:text-[1.2rem]">
              How we&apos;ll put your club in front of more people, together.
            </p>
          </div>
        </header>

        <section className={section}>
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

        <section id="apply" aria-labelledby="apply-heading" className={`${section} scroll-mt-28`}>
          <div className={wrap}>
            <div className="rounded-2xl border border-[#1A1A1A]/10 bg-white p-5 text-left text-[#1A1A1A] shadow-[0_10px_30px_rgba(0,0,0,0.35)] sm:p-8">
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

        <section className={section}>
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

        <section className={section}>
          <div className={wrap}>
            <h2 className={h2}>Next: club vs club challenges</h2>
            <p className={p}>
              Friendly competition makes great videos. We&apos;ll organise episodes with several clubs, built around real
              challenges, light rivalry and fun.
            </p>
            <div className={grid}>
              <Card heading="Real rivalry" body="Clubs will compete on camera. Viewers pick sides." />
              <Card heading="Entertainment first" body="Short, punchy episodes people finish and share." />
              <Card heading="Everyone wins" body="Every club will get exposure and content." />
            </div>
            <p className="mt-6 font-semibold text-white">
              Safety first. Every challenge will run within your club&apos;s own safety rules, with your qualified coaches.
            </p>
          </div>
        </section>

        <section className={section}>
          <div className={wrap}>
            <h2 className={h2}>Videographers and splitting the bill</h2>
            <p className={p}>
              We&apos;ll organise professional videographers. Several clubs will share one shoot, so each pays a share. We&apos;ll
              quote each shoot up front.
            </p>
            <p className="mt-6 mb-3.5 font-semibold text-white">Typical UK videographer rates (2026):</p>
            <div className="overflow-x-auto rounded-[14px] border border-[#2a2a3a] bg-[#14141c]">
              <table className="w-full border-collapse text-left text-white">
                <thead>
                  <tr className="border-b border-[#2a2a3a]">
                    <th scope="col" className="px-5 py-3 font-semibold">Filming day rate</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Typical UK range</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#2a2a3a]">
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
            <p className="mt-6 mb-3.5 text-white">Editing a short episode: £250 to £700.</p>
            <p className={p}>
              Rates usually cover labour only. Kit and travel can be extra.
            </p>
          </div>
        </section>

        <section className={section}>
          <div className={wrap}>
            <h2 className={h2}>Building the network together</h2>
            <ul className="my-4 ml-5 list-disc space-y-1 text-white">
              <li>Tagging each other sends viewers between clubs.</li>
              <li>Shared episodes get more views.</li>
              <li>We&apos;ll get to know you and your coaches personally.</li>
            </ul>
          </div>
        </section>

        <section className={section}>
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

        <section className={section}>
          <div className={wrap}>
            <h2 className={h2}>The 2027 season plan</h2>
            <p className={p}>From April 2027 we&apos;ll make at least 15 episodes a year across our sports.</p>
            <div className={grid}>
              <Card
                heading="Visits, then filming."
                body="I'll visit and review clubs across the UK, meet coaches and learn how each venue runs, and film the first episodes from April 2027. If your club would like to take part, get in touch."
              />
              <Card
                heading="One headquarters per sport."
                body="Each sport gets one club or venue as its base. Coaches and owners meet there to plan episodes, agree challenges and set the calendar. One base keeps it simple and builds a stronger local network."
              />
              <Card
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
