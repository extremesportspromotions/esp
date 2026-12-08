import { requireOwner } from "@/lib/hq/auth";
import { LOG_STORAGE_NOTE, recentActions, type HqAction } from "@/lib/hq/log";

export const dynamic = "force-dynamic";

const LABEL: Record<HqAction, string> = {
  login_ok: "Signed in",
  login_fail: "Wrong passphrase",
  login_locked: "Blocked (too many tries)",
  logout: "Signed out",
};

const when = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  dateStyle: "medium",
  timeStyle: "medium",
});

export default async function HqActivity() {
  await requireOwner();
  const rows = recentActions();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h1 className="text-xl font-extrabold text-[#0E2141]">Activity</h1>
      <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{LOG_STORAGE_NOTE}</p>
      {rows.length === 0 ? (
        <p className="mt-4 text-slate-600">Nothing recorded on this server yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {rows.map((r, i) => (
            <li key={`${r.at}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <span className="font-semibold text-slate-900">{LABEL[r.action]}</span>
              <span className="text-sm text-slate-600">
                <time dateTime={r.at}>{when.format(new Date(r.at))}</time> (UK time) · from {r.who}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
