import { REFUND_LINE, FEE_COVERS } from "@/lib/payment";

export const MATCH_FEE_ROWS = [
  { want: "Training", fee: "£19.99 per person" },
] as const;

/** The match fees as clean, easy-to-read lines: what you want on the left, the fee on the right. */
export default function MatchFeeTable() {
  return (
    <div className="not-prose">
      <p className="flex justify-between gap-4 border-b border-[#1A1A1A]/15 pb-1 text-[11px] font-semibold uppercase tracking-wide text-[#1A1A1A]/55">
        <span>What you want</span>
        <span>ESP match fee</span>
      </p>
      <ul className="divide-y divide-[#1A1A1A]/10">
        {MATCH_FEE_ROWS.map((r) => (
          <li key={r.want} className="flex items-baseline justify-between gap-4 py-1 text-sm leading-snug text-[#1A1A1A]/80">
            <span>{r.want}</span>
            <span className="shrink-0 whitespace-nowrap font-semibold text-[#1A1A1A]">{r.fee}</span>
          </li>
        ))}
      </ul>
      <p data-refund-line className="mt-1.5 rounded-md bg-accent/10 px-3 py-1.5 text-sm font-semibold text-[#1A1A1A]">{REFUND_LINE}</p>
      <p className="mt-1.5 text-xs leading-snug text-[#1A1A1A]/65">{FEE_COVERS}</p>
    </div>
  );
}
