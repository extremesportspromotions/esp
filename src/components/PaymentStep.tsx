import { PAYMENT_NOTE } from "@/lib/payment";

/**
 * Final-step payment summary on the enquiry form. While PAYMENT_MODE is
 * "email-link" it only shows the chosen fee and what happens next; a Stripe
 * Checkout button can be added here once Stripe is live.
 */
export default function PaymentStep({ feeLabel }: { feeLabel: string }) {
  return (
    <div id="payment-step" className="rounded-xl border border-[#1A1A1A]/10 bg-[#FFFFFF] p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[#1A1A1A]/55">Your match fee</p>
      <p className="mt-1 font-semibold text-[#1A1A1A]">{feeLabel || "Not chosen yet"}</p>
      <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/75">
        This is the ESP match fee, paid up front. The coach or club bills you separately for the training. Full refund if we can&apos;t match you within 14 days.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[#1A1A1A]/75">{PAYMENT_NOTE}</p>
    </div>
  );
}
