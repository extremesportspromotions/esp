export default function ValueProposition() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-y border-[#1A1A1A]/10 bg-[#F7F7F7]"
    >
            
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">
            Why ESP
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#1A1A1A] sm:text-4xl">
            Get trained by a pro.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#1A1A1A]/75 sm:text-lg">
            Extreme Sports Promotions connects students with professional
            extreme-sports coaches.
          </p>
          <ul className="mt-6 space-y-3 text-[#1A1A1A]/80">
            {[
              "UK-based coaches across land, air, and water sports",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white"
                  aria-hidden
                >
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a
            href="#enquire"
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-accent px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1B3A6B] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Send an enquiry
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Qualified coaches",
              body: "We look for coaches with recognised qualifications, experience and clear teaching.",
            },
            {
              title: "Student-first",
              body: "Built around learners who want structured progress—not guesswork.",
            },
            {
              title: "16 sports",
              body: "From mountaineering to hang gliding, find the right coach for you.",
            },
          ].map((card) => (
            <article
              key={card.title}
              className="rounded-2xl border border-[#1A1A1A]/10 bg-white p-6 transition hover:border-[#1A1A1A]/25"
            >
              <h3 className="font-display text-lg font-semibold text-[#1A1A1A]">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/65">
                {card.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
