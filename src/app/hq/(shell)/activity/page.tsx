import { dbConfigured } from "@/lib/db";
import { requireOwner } from "@/lib/hq/auth";
import { logStorageNote, recentActions, type HqAction } from "@/lib/hq/log";
import { logoutEverywhereAction } from "../../actions";

export const dynamic = "force-dynamic";

const LABEL: Record<HqAction, string> = {
  login_ok: "Signed in",
  login_fail: "Wrong passphrase",
  login_locked: "Blocked (too many tries)",
  logout: "Signed out",
  logout_all: "Signed out all devices",
  booking_viewed: "Opened a booking",
  booking_status_changed: "Changed a booking's status",
  booking_note_added: "Added a booking note",
  booking_added: "Added a booking by hand",
  payments_refreshed: "Checked payments with Stripe",
  cv_added: "Added a CV Bank entry",
  cv_edited: "Edited a CV Bank entry",
  cv_tag_changed: "Changed a CV Bank tag",
  cv_note_added: "Added a CV Bank note",
  cv_used_marked: "Marked a CV Bank entry as used",
  cv_contact_copied: "Copied a CV Bank contact",
  cv_file_opened: "Opened a CV file",
  cv_review_kept: "Kept a CV Bank entry for 24 more months",
  cv_deleted: "Deleted a CV Bank entry",
  cv_exported: "Downloaded the CV Bank (CSV)",
  cv_test_data_added: "Added Test data to the CV Bank (preview only)",
  match_started: "Started a match in the Organiser",
  match_saved: "Saved a match form",
  match_shortlist_added: "Added a club or coach to a shortlist",
  match_shortlist_removed: "Removed a club or coach from a shortlist",
  match_reply_changed: "Changed a shortlist reply",
  match_club_chosen: "Chose a club or coach for a match",
  template_generated: "Made the introduction emails (not sent)",
  template_copied: "Copied an introduction email",
  match_marked: "Marked a booking as matched",
  match_completed: "Marked a match complete",
  match_undone: "Moved a match back to draft",
  match_cancelled: "Cancelled a match",
  matches_exported: "Downloaded the completion log (CSV)",
  pair_row_saved: "Edited a row in the matching window",
  pair_row_reset: "Reset a row in the matching window",
  pair_status_set: "Set a matching row's status by hand",
  pair_override_set: "Overrode a blocked match, with a reason",
  pair_override_cleared: "Removed a match override",
  pair_medical_saved: "Saved the private medical row (details not logged)",
  pair_cv_updated: "Updated a CV entry from a match",
  health_details_cleared: "Cleared a booking's health details (details not logged)",
};

const when = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  dateStyle: "medium",
  timeStyle: "medium",
});

export default async function HqActivity() {
  await requireOwner();
  const rows = await recentActions();
  const note = logStorageNote();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h1 className="text-xl font-extrabold text-[#0E2141]">Activity</h1>
      {note ? <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{note}</p> : null}
      {rows.length === 0 ? (
        <p className="mt-4 text-slate-600">Nothing recorded on this server yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {rows.map((r, i) => (
            <li key={`${r.at}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <span className="font-semibold text-slate-900">
                {LABEL[r.action] ?? r.action}
                {r.detail ? " " : null}
                {r.detail ? <span className="ml-2 font-normal text-slate-600">{r.action === "login_ok" ? `(${r.detail})` : r.detail}</span> : null}
              </span>
              <span className="text-sm text-slate-600">
                <time dateTime={r.at}>{when.format(new Date(r.at))}</time> (UK time) · from {r.who}
              </span>
            </li>
          ))}
        </ul>
      )}
      {dbConfigured() ? (
        <form action={logoutEverywhereAction} className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-600">Lost a phone, or signed in somewhere you shouldn&apos;t have? This signs out every device, including any kept signed in for 30 days.</p>
          <button type="submit" className="mt-2 min-h-11 rounded-lg border border-red-300 bg-white px-4 text-sm font-bold text-red-800 hover:bg-red-50">
            Sign out all devices
          </button>
        </form>
      ) : null}
    </div>
  );
}
