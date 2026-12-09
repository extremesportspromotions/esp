"use client";

import { useActionState } from "react";
import { addBookingAction, type AddState } from "../actions";

type Opt = { id: string; label: string };

const field = "min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base";
const lab = "mb-1 block text-sm font-bold text-[#0E2141]";

export default function AddBookingForm({ sports, fees }: { sports: Opt[]; fees: Opt[] }) {
  const [state, action, pending] = useActionState<AddState, FormData>(addBookingAction, null);
  return (
    <form action={action} className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="text-base font-extrabold text-[#0E2141]">Customer</legend>
        <div>
          <label className={lab} htmlFor="name">Name</label>
          <input id="name" name="name" required maxLength={100} className={field} autoComplete="off" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={lab} htmlFor="email">Email</label>
            <input id="email" name="email" type="email" maxLength={254} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" maxLength={40} className={field} autoComplete="off" />
          </div>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-base">
          <input type="checkbox" name="under18" className="h-5 w-5" /> Under 18 (add the parent or guardian below)
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={lab} htmlFor="guardianName">Guardian name</label>
            <input id="guardianName" name="guardianName" maxLength={100} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="guardianPhone">Guardian phone</label>
            <input id="guardianPhone" name="guardianPhone" type="tel" maxLength={40} className={field} autoComplete="off" />
          </div>
          <div>
            <label className={lab} htmlFor="guardianEmail">Guardian email</label>
            <input id="guardianEmail" name="guardianEmail" type="email" maxLength={254} className={field} autoComplete="off" />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-base font-extrabold text-[#0E2141]">Booking</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={lab} htmlFor="sport">Sport</label>
            <select id="sport" name="sport" className={field} defaultValue="">
              <option value="">Not chosen yet</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="kind">Who it&apos;s for</label>
            <select id="kind" name="kind" className={field} defaultValue="individual">
              <option value="individual">One person</option>
              <option value="group">Group</option>
              <option value="corporate">Company</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="groupSize">Group size (groups only)</label>
            <input id="groupSize" name="groupSize" inputMode="numeric" pattern="[0-9]*" maxLength={2} className={field} />
          </div>
          <div>
            <label className={lab} htmlFor="organisation">Organisation (groups only)</label>
            <input id="organisation" name="organisation" maxLength={120} className={field} />
          </div>
          <div>
            <label className={lab} htmlFor="dates">Preferred dates</label>
            <input id="dates" name="dates" maxLength={200} className={field} />
          </div>
          <div>
            <label className={lab} htmlFor="location">Location</label>
            <input id="location" name="location" maxLength={120} className={field} />
          </div>
          <div>
            <label className={lab} htmlFor="level">Level</label>
            <select id="level" name="level" className={field} defaultValue="">
              <option value="">Not known</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="fee">Match fee</label>
            <select id="fee" name="fee" className={field} defaultValue="">
              <option value="">Not set / quoted</option>
              {fees.map((f) => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={lab} htmlFor="payment">Payment</label>
            <select id="payment" name="payment" className={field} defaultValue="awaiting_link">
              <option value="awaiting_link">Send payment link</option>
              <option value="pending">Not paid yet (Stripe)</option>
              <option value="paid">Paid</option>
              <option value="quoted">Quote needed</option>
            </select>
          </div>
        </div>
        <div>
          <label className={lab} htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" rows={3} maxLength={1500} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base" />
        </div>
      </fieldset>

      {state?.error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-base text-red-900">{state.error}</p>
      ) : null}
      <button type="submit" disabled={pending} className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A] disabled:opacity-60 sm:w-auto">
        {pending ? "Saving…" : "Save booking"}
      </button>
    </form>
  );
}
