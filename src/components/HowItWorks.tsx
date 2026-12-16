import MatchFeeTable from "./MatchFeeTable";

type Step = {
  step: string;
  title: string;
  body?: string;
  feeTable?: boolean;
};

const steps: Step[] = [
  {
    step: "01",
    title: "Send an enquiry",
    body: "Send the form with your sport, level and goals.",
  },
  {
    step: "02",
    title: "Pay the match fee",
    feeTable: true,
  },
  {
    step: "03",
    title: "We find the right coach",
    body: "A UK professional who fits your sport, level and goals.",
  },
  {
    step: "04",
    title: "We introduce you",
    body: "You get their details, agree the course, and book with them.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-28 bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1A1A]/55 sm:text-sm">
            How it works
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#1A1A1A] sm:text-4xl">
            From enquiry to first session in four clear steps
          </h2>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.step}
              className="relative rounded-2xl border border-[#1A1A1A]/10 bg-white p-6"
            >
              <span className="text-sm font-semibold tracking-[0.12em] text-[#1A1A1A]/50">
                {s.step}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-[#1A1A1A]">{s.title}</h3>
              {s.feeTable && (
                <div className="mt-3">
                  <MatchFeeTable />
                </div>
              )}
              {s.body && (
                <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/65">{s.body}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
