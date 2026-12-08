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
  verifyPassphrase,
} from "@/lib/hq/auth";
import { logAction } from "@/lib/hq/log";

export type LoginState = { error: string } | null;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  requireConfigured();
  const who = await callerHash();
  if (lockedFor(who) > 0) {
    logAction("login_locked", who);
    return { error: "Too many wrong tries. Please wait 15 minutes and try again." };
  }
  const raw = formData.get("passphrase");
  const passphrase = typeof raw === "string" ? raw : "";
  if (await verifyPassphrase(passphrase)) {
    clearFails(who);
    await createSession();
    logAction("login_ok", who);
    redirect("/hq");
  }
  const { locked } = recordFail(who);
  logAction("login_fail", who);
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
    logAction("logout", await callerHash());
  }
  await destroySession();
  redirect("/hq/login");
}
