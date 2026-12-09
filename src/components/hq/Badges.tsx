import { PAYMENT_LABEL, STATUS_LABEL, type BookingStatus, type PaymentStatus } from "@/lib/hq/bookings";

const PAY_STYLE: Record<PaymentStatus, string> = {
  paid: "bg-emerald-100 text-emerald-900 border-emerald-300",
  pending: "bg-amber-50 text-amber-900 border-amber-300",
  awaiting_link: "bg-amber-50 text-amber-900 border-amber-300",
  quoted: "bg-sky-50 text-sky-900 border-sky-300",
  refunded: "bg-slate-100 text-slate-700 border-slate-300",
};
const STATUS_STYLE: Record<BookingStatus, string> = {
  new: "bg-[#C9A96A] text-[#0E2141] border-[#C9A96A]",
  in_progress: "bg-white text-[#0E2141] border-[#0E2141]/40",
  matched: "bg-[#0E2141] text-white border-[#0E2141]",
  complete: "bg-slate-200 text-slate-800 border-slate-300",
};

const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold";

export function PaymentBadge({ s }: { s: PaymentStatus }) {
  return <span className={`${base} ${PAY_STYLE[s]}`}>{PAYMENT_LABEL[s]}</span>;
}
export function StatusBadge({ s }: { s: BookingStatus }) {
  return <span className={`${base} ${STATUS_STYLE[s]}`}>{STATUS_LABEL[s]}</span>;
}
export function Under18Badge() {
  return <span className={`${base} border-red-300 bg-red-50 text-red-800`}>Under 18</span>;
}
export function TestBadge() {
  return <span className={`${base} border-violet-300 bg-violet-50 text-violet-800`}>Test data</span>;
}
