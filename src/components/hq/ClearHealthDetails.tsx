/**
 * Stage 5F: the "Clear health details" button, folded behind its own heading so it is never pressed by accident.
 * Opening it shows what will be cleared, a confirmation tick, and the button. Works without JavaScript.
 */
export function ClearHealthDetails({
  bookingId,
  action,
  from,
}: {
  bookingId: string;
  action: (formData: FormData) => Promise<void>;
  from: "booking" | "due";
}) {
  return (
    <details className="mt-3 rounded-lg border border-red-200 px-3" data-clear-health>
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-red-800">Clear health details</summary>
      <form action={action} className="space-y-2 pb-3">
        <input type="hidden" name="id" value={bookingId} />
        <input type="hidden" name="from" value={from} />
        <p className="text-sm text-slate-700">
          This empties the Medical requirements on this booking and the private medical row on its matches, and records
          today&apos;s date. It can&apos;t be undone. The rest of the booking stays as it is.
        </p>
        <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="confirm" className="h-5 w-5 shrink-0" />
          Yes, clear the health details for this booking.
        </label>
        <button
          type="submit"
          className="min-h-12 w-full rounded-lg border border-red-300 bg-white px-3 text-sm font-bold text-red-800"
        >
          Clear health details
        </button>
      </form>
    </details>
  );
}
