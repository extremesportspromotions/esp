import "server-only";

/**
 * HQ action log (Stage 1, INTERIM).
 * Records sign-ins, sign-outs and failed attempts with a timestamp. It never stores passphrases,
 * tokens, contact details or email text, and the caller is only a short one-way hash.
 *
 * Where entries go until the database is added:
 *  1. one JSON line per event in the Vercel runtime logs (search for "hq_action"), and
 *  2. a short in-memory list on this server instance, shown on the Activity page.
 * Vercel's free plan keeps runtime logs only briefly and the memory list is cleared whenever the
 * instance restarts, so this is NOT a permanent record yet. The Activity page says so.
 */
export type HqAction = "login_ok" | "login_fail" | "login_locked" | "logout";
export type HqLogEntry = { at: string; action: HqAction; who: string };

const g = globalThis as unknown as { __hqLog?: HqLogEntry[] };
const buffer = (g.__hqLog ??= []);
const MAX = 200;

export function logAction(action: HqAction, who: string): void {
  const entry: HqLogEntry = { at: new Date().toISOString(), action, who };
  buffer.unshift(entry);
  if (buffer.length > MAX) buffer.length = MAX;
  console.log(JSON.stringify({ hq_action: entry.action, at: entry.at, who: entry.who }));
}

export function recentActions(): HqLogEntry[] {
  return [...buffer];
}

export const LOG_STORAGE_NOTE =
  "Temporary log: this list lives in the server's memory and in Vercel's short-lived logs. It is cleared when the server restarts. A permanent log arrives with the database.";
