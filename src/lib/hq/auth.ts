import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";

/**
 * ESP HQ sign-in (Stage 1).
 *
 * - One owner, one passphrase. Only a scrypt HASH is held, in the HQ_PASSPHRASE_HASH env var.
 * - The session is a signed, stateless cookie (HMAC-SHA256 with HQ_SESSION_SECRET): httpOnly, secure,
 *   sameSite=strict, scoped to /hq so it is never sent to the public site.
 * - If either env var is missing, HQ does not exist: every /hq route returns 404 (so merging this code
 *   to production changes nothing until Matthew's passphrase is set).
 *
 * INTERIM (until the database is added): sessions cannot be revoked one by one on the server, there is
 * a fixed 12-hour expiry instead of an idle timeout, and the failed-attempt counter lives in memory on
 * each server instance. Changing HQ_SESSION_SECRET signs everyone out at once.
 */

export const SESSION_COOKIE = "hq_session";
export const SESSION_SECONDS = 12 * 60 * 60;
export const LOCK_AFTER_FAILS = 5;
export const LOCK_MS = 15 * 60_000;
export const FAIL_DELAY_MS = 1200;
const MAX_PASSPHRASE_LENGTH = 256;

type Session = { sid: string; iat: number; exp: number };

function secret(): string | null {
  const s = process.env.HQ_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

function storedHash(): string | null {
  const h = process.env.HQ_PASSPHRASE_HASH;
  return h && h.startsWith("scrypt:") ? h : null;
}

/** True only when both secrets are present. When false, HQ answers 404 everywhere. */
export function hqConfigured(): boolean {
  return secret() !== null && storedHash() !== null;
}

const b64u = (b: Buffer) => b.toString("base64url");

function derive(passphrase: string, salt: Buffer, n: number, r: number, p: number, len: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(passphrase.normalize("NFKC"), salt, len, { N: n, r, p, maxmem: 128 * n * r * 2 }, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

/** Hash format: scrypt:N:r:p:salt(base64url):hash(base64url). Used by scripts/hq-hash-passphrase.mjs. */
export async function verifyPassphrase(input: string): Promise<boolean> {
  const stored = storedHash();
  if (!stored || input.length === 0 || input.length > MAX_PASSPHRASE_LENGTH) return false;
  const parts = stored.split(":");
  if (parts.length !== 6) return false;
  const [, n, r, p, salt, hash] = parts;
  try {
    const expected = Buffer.from(hash, "base64url");
    const got = await derive(input, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p), expected.length);
    return got.length === expected.length && timingSafeEqual(got, expected);
  } catch {
    return false;
  }
}

function sign(payload: string): string {
  return b64u(createHmac("sha256", secret() ?? "").update(payload).digest());
}

function parseSession(value: string | undefined): Session | null {
  if (!value || !secret()) return null;
  const [v, payload, sig] = value.split(".");
  if (v !== "v1" || !payload || !sig) return null;
  const want = Buffer.from(sign(`v1.${payload}`));
  const have = Buffer.from(sig);
  if (want.length !== have.length || !timingSafeEqual(want, have)) return null;
  try {
    const s = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (typeof s.sid !== "string" || typeof s.exp !== "number") return null;
    if (s.exp * 1000 < Date.now()) return null;
    if (revoked.has(s.sid)) return null;
    return s;
  } catch {
    return null;
  }
}

// Best-effort only (this server instance). The signed cookie is also deleted in the browser on log out.
const revoked = new Set<string>();

export async function createSession(): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const session: Session = { sid: b64u(randomBytes(16)), iat: now, exp: now + SESSION_SECONDS };
  const payload = b64u(Buffer.from(JSON.stringify(session)));
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `v1.${payload}.${sign(`v1.${payload}`)}`, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/hq",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const s = parseSession(jar.get(SESSION_COOKIE)?.value);
  if (s) revoked.add(s.sid);
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/hq", maxAge: 0 });
}

export async function isOwner(): Promise<boolean> {
  if (!hqConfigured()) return false;
  const jar = await cookies();
  return parseSession(jar.get(SESSION_COOKIE)?.value) !== null;
}

/** Call at the top of EVERY HQ page, server action and route handler. Logged out = plain 404. */
export async function requireOwner(): Promise<void> {
  if (!(await isOwner())) notFound();
}

/** HQ is not set up at all (no hash or secret): behave as if the route does not exist. */
export function requireConfigured(): void {
  if (!hqConfigured()) notFound();
}

/** Short one-way hash of the caller's IP, for rate limiting and the log (never the raw address). */
export async function callerHash(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${secret() ?? ""}:${ip}`).digest("hex").slice(0, 12);
}

// Failed-attempt counter. INTERIM: in memory, per server instance (a database counter replaces it later).
const fails = new Map<string, { count: number; first: number; lockedUntil: number }>();

export function lockedFor(key: string): number {
  const f = fails.get(key);
  if (!f) return 0;
  const left = f.lockedUntil - Date.now();
  if (left > 0) return left;
  if (Date.now() - f.first > LOCK_MS) fails.delete(key);
  return 0;
}

export function recordFail(key: string): { locked: boolean } {
  const now = Date.now();
  let f = fails.get(key);
  if (!f || now - f.first > LOCK_MS) f = { count: 0, first: now, lockedUntil: 0 };
  f.count += 1;
  if (f.count >= LOCK_AFTER_FAILS) f.lockedUntil = now + LOCK_MS;
  fails.set(key, f);
  return { locked: f.lockedUntil > now };
}

export function clearFails(key: string): void {
  fails.delete(key);
}
