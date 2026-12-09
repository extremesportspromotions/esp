"use server";

import { redirect } from "next/navigation";
import {
  FAIL_DELAY_MS,
  LOCK_AFTER_FAILS,
  callerHash,
  clearFails,
  createSession,
  destroySession,
  isOwner,
  lockedFor,
  recordFail,
  requireConfigured,
  requireOwner,
  revokeAllSessions,
  verifyPassphrase,
} from "@/lib/hq/auth";
import { logAction } from "@/lib/hq/log";

export type LoginState = { error: string } | null;

const DB_DOWN = "HQ can't reach its database just now. Please wait a minute and try again.";

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  requireConfigured();
  const who = await callerHash();
  let ok = false;
  try {
    if ((await lockedFor(who)) > 0) {
      await logAction("login_locked", who);
      return { error: "Too many wrong tries. Please wait 15 minutes and try again." };
    }
    const raw = formData.get("passphrase");
    const passphrase = typeof raw === "string" ? raw : "";
    if (await verifyPassphrase(passphrase)) {
      await clearFails(who);
      const keep = formData.get("keep") === "on";
      await createSession(keep);
      await logAction("login_ok", who, keep ? { detail: "kept signed in 30 days" } : undefined);
      ok = true;
    }
  } catch {
    return { error: DB_DOWN };
  }
  if (ok) redirect("/hq");
  let locked = false;
  try {
    locked = (await recordFail(who)).locked;
  } catch {
    return { error: DB_DOWN };
  }
  await logAction("login_fail", who);
  await new Promise((r) => setTimeout(r, FAIL_DELAY_MS));
  return {
    error: locked
      ? `That wasn't right, and you've had ${LOCK_AFTER_FAILS} tries. Please wait 15 minutes.`
      : "That passphrase wasn't right. Please try again.",
  };
}

export async function logoutAction(): Promise<void> {
  requireConfigured();
  if (await isOwner()) {
    await requireOwner();
    await logAction("logout", await callerHash());
  }
  await destroySession();
  redirect("/hq/login");
}

/** Signs out every phone and computer, including this one (kept-signed-in sessions too). */
export async function logoutEverywhereAction(): Promise<void> {
  await requireOwner();
  const who = await callerHash();
  const n = await revokeAllSessions();
  await logAction("logout_all", who, { detail: `${n} session(s) ended` });
  await destroySession();
  redirect("/hq/login");
}
