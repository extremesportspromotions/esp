type Step = {
  step: string;
  title: string;
  body: string;
  note?: string;
};

// Wording taken verbatim from Matthew's "How our booking system works" sheet (25 Dec 2026).
const steps: Step[] = [
  {
    step: "01",
    title: "Submit Enquiry",
    body: "Tell us what you want. Complete a short enquiry for solo training or group events. Pay the £19.99 organisation fee to begin.",
  },
  {
    step: "02",
    title: "ESP Organises",
    body: "We research, locate, contact and coordinate suitable providers through our network. Once you are satisfied with the match, we make the introduction and remove the fuss.",
  },
  {
    step: "03",
    title: "Payments",
    body: "Pay ESP’s organisation fee through our secure payment system. You then pay the provider the agreed rates for the event or training.",
    note: "£19.99 per person · Full refund if we can't match you within 14 days.",
  },
  {
    step: "04",
    title: "Your Experience",
    body: "You begin your training or group event with the appropriate coaching. Everything is arranged around your requirements so you can focus on the activity.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-28 bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">
            How it works
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold text-[#1A1A1A] sm:text-3xl">
            How our booking system works
          </h2>
        </div>

        <ol className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
          {steps.map((s) => (
            <li
              key={s.step}
              className="relative min-w-0 rounded-xl border border-[#1A1A1A]/10 bg-white px-4 py-3.5 sm:p-5"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="text-sm font-semibold tracking-[0.12em] text-[#0E2141]/60">
                  {s.step}
                </span>
                <h3 className="text-base font-semibold text-[#0E2141] sm:text-lg">{s.title}</h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1A1A1A]/70 sm:text-[15px]">{s.body}</p>
              {s.note && (
                <p
                  data-fee-note
                  className="mt-3 rounded-md bg-[#0E2141]/[0.06] px-3 py-1.5 text-sm font-semibold leading-snug text-[#0E2141]"
                >
                  {s.note}
                </p>
              )}
            </li>
          ))}
        </ol>

        <p
          data-how-it-works-tagline
          className="mt-5 text-center text-sm font-medium leading-relaxed text-[#1A1A1A]/75 sm:mt-6 sm:text-base"
        >
          ESP matches and organises your sports training and events. Direct, efficient, no fuss.
        </p>
      </div>
    </section>
  );
}
