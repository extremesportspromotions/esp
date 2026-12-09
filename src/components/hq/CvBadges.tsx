import { INSURANCE_LABEL, TAG_LABEL, type CvRow, type CvTag } from "@/lib/hq/cvbank";

const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold";

export const TAG_STYLE: Record<CvTag, string> = {
  preferred: "border-[#C9A96A] bg-[#C9A96A] text-[#0E2141]",
  verified: "border-[#0E2141] bg-[#0E2141] text-white",
  available: "border-emerald-300 bg-emerald-100 text-emerald-900",
  do_not_use: "border-red-300 bg-red-100 text-red-900",
};

export function TagBadge({ t }: { t: CvTag }) {
  return <span className={`${base} ${TAG_STYLE[t]}`}>{TAG_LABEL[t]}</span>;
}

/** Insurance state with a warning when it has ended or ends within 30 days. */
export function insuranceState(r: Pick<CvRow, "insurance_status" | "insurance_expiry">): { label: string; tone: "ok" | "warn" | "bad" | "none" } {
  if (r.insurance_status === "expired") return { label: "Insurance expired", tone: "bad" };
  if (r.insurance_status === "confirmed") {
    if (r.insurance_expiry) {
      const days = Math.floor((r.insurance_expiry.getTime() - Date.now()) / 86_400_000);
      if (days < 0) return { label: "Insurance ended", tone: "bad" };
      if (days <= 30) return { label: `Insurance ends in ${days} day${days === 1 ? "" : "s"}`, tone: "warn" };
    }
    return { label: "Insured", tone: "ok" };
  }
  return { label: `Insurance ${INSURANCE_LABEL.unknown.toLowerCase()}`, tone: "none" };
}

const TONE = {
  ok: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warn: "border-amber-300 bg-amber-50 text-amber-900",
  bad: "border-red-300 bg-red-50 text-red-800",
  none: "border-slate-300 bg-slate-50 text-slate-700",
};

export function InsuranceBadge({ r }: { r: Pick<CvRow, "insurance_status" | "insurance_expiry"> }) {
  const s = insuranceState(r);
  return <span className={`${base} ${TONE[s.tone]}`}>{s.label}</span>;
}

export function LeadBadge() {
  return <span className={`${base} border-sky-300 bg-sky-50 text-sky-900`}>Lead, not vetted</span>;
}
