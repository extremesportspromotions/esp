import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { dbConfigured, query } from "@/lib/db";

/**
 * ESP HQ sign-in (Stage 1).
 *
 * - One owner, one passphrase. Only a scrypt HASH is held, in the HQ_PASSPHRASE_HASH env var.
 * - The session is a signed cookie (HMAC-SHA256 with HQ_SESSION_SECRET): httpOnly, secure,
 *   sameSite=lax, scoped to /hq so it is never sent to the public site.
 * - Length: 12 hours by default. If "Keep me signed in on this phone" is ticked, a fixed 30 days from sign-in
 *   (no renewal on use, so 30 days is also the hard cap). Both are enforced by the cookie AND by the hq_sessions row.
 * - If either env var is missing, HQ does not exist: every /hq route returns 404 (so merging this code
 *   to production changes nothing until Matthew's passphrase is set).
 *
 * With the database (Stage 2, DATABASE_URL set): every session is also a row in hq_sessions. The cookie
 * only works while that row exists, has not expired and has not been revoked, so a cookie copied before
 * log out is rejected afterwards. Failed sign-ins are counted in hq_login_attempts, so the lockout holds
 * across every server instance and restart. If the database cannot be reached, HQ fails closed.
 *
 * Without the database (Stage 1 fallback): the session is only the signed cookie, log out is best effort
 * on one instance, and the failed-attempt counter lives in memory. Changing HQ_SESSION_SECRET signs
 * everyone out at once in both modes.
 */

export const SESSION_COOKIE = "hq_session";
export const SESSION_SECONDS = 12 * 60 * 60;
export const SESSION_KEEP_SECONDS = 30 * 24 * 60 * 60;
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
    if (!dbConfigured() && revoked.has(s.sid)) return null;
    return s;
  } catch {
    return null;
  }
}

// Fallback without the database: best effort only (this server instance).
const revoked = new Set<string>();

const sidHash = (sid: string) => createHash("sha256").update(sid).digest("hex");

export async function createSession(keep = false): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const seconds = keep ? SESSION_KEEP_SECONDS : SESSION_SECONDS;
  const session: Session = { sid: b64u(randomBytes(32)), iat: now, exp: now + seconds };
  if (dbConfigured()) {
    const ua = ((await headers()).get("user-agent") ?? "").slice(0, 60);
    await query(
      "INSERT INTO hq_sessions (sid_hash, expires_at, ip_hash, user_agent_short) VALUES ($1, to_timestamp($2), $3, $4)",
      [sidHash(session.sid), session.exp, await callerHash(), ua],
    );
  }
  const payload = b64u(Buffer.from(JSON.stringify(session)));
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `v1.${payload}.${sign(`v1.${payload}`)}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/hq",
    maxAge: seconds,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const s = parseSession(jar.get(SESSION_COOKIE)?.value);
  if (s) {
    revoked.add(s.sid);
    if (dbConfigured()) {
      await query("UPDATE hq_sessions SET revoked_at = now() WHERE sid_hash = $1 AND revoked_at IS NULL", [sidHash(s.sid)]).catch(
        () => {},
      );
    }
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/hq", maxAge: 0 });
}

/** Signs out every device (all sessions), for example if a phone is lost. Database mode only. */
export async function revokeAllSessions(): Promise<number> {
  if (!dbConfigured()) return 0;
  const rows = await query("UPDATE hq_sessions SET revoked_at = now() WHERE revoked_at IS NULL RETURNING id");
  return rows.length;
}

export async function isOwner(): Promise<boolean> {
  if (!hqConfigured()) return false;
  const jar = await cookies();
  const s = parseSession(jar.get(SESSION_COOKIE)?.value);
  if (!s) return false;
  if (!dbConfigured()) return true;
  try {
    // The row must exist, be unexpired and not revoked. last_seen_at is refreshed at most every 5 minutes.
    const rows = await query(
      `UPDATE hq_sessions SET last_seen_at = CASE WHEN last_seen_at < now() - interval '5 minutes' THEN now() ELSE last_seen_at END
        WHERE sid_hash = $1 AND revoked_at IS NULL AND expires_at > now() RETURNING id`,
      [sidHash(s.sid)],
    );
    return rows.length === 1;
  } catch {
    return false; // fail closed
  }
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

// Failed-attempt counter. With the database it is shared by every server instance (hq_login_attempts);
// without it, it lives in memory on this instance only.
const fails = new Map<string, { count: number; first: number; lockedUntil: number }>();
/** Many wrong tries from many addresses in 15 minutes pauses sign-in for everyone for 15 minutes. */
export const GLOBAL_LOCK_FAILS = 50;

/** Milliseconds this caller must still wait, or 0. Throws if the database cannot be reached. */
export async function lockedFor(key: string): Promise<number> {
  if (dbConfigured()) {
    const [r] = await query<{ ip_fails: number; ip_first: Date | null; all_fails: number; all_first: Date | null }>(
      `WITH last_ok AS (SELECT max(at) AS at FROM hq_login_attempts WHERE ip_hash = $1 AND success)
       SELECT
         (SELECT count(*)::int FROM hq_login_attempts a, last_ok
            WHERE a.ip_hash = $1 AND NOT a.success AND a.at > now() - interval '15 minutes'
              AND (last_ok.at IS NULL OR a.at > last_ok.at)) AS ip_fails,
         (SELECT min(at) FROM (SELECT a.at FROM hq_login_attempts a, last_ok
            WHERE a.ip_hash = $1 AND NOT a.success AND a.at > now() - interval '15 minutes'
              AND (last_ok.at IS NULL OR a.at > last_ok.at) ORDER BY a.at DESC LIMIT $2) x) AS ip_first,
         (SELECT count(*)::int FROM hq_login_attempts WHERE NOT success AND at > now() - interval '15 minutes') AS all_fails,
         (SELECT min(at) FROM (SELECT at FROM hq_login_attempts WHERE NOT success AND at > now() - interval '15 minutes'
            ORDER BY at DESC LIMIT $3) y) AS all_first`,
      [key, LOCK_AFTER_FAILS, GLOBAL_LOCK_FAILS],
    );
    let wait = 0;
    if (r.ip_fails >= LOCK_AFTER_FAILS && r.ip_first) wait = Math.max(wait, r.ip_first.getTime() + LOCK_MS - Date.now());
    if (r.all_fails >= GLOBAL_LOCK_FAILS && r.all_first) wait = Math.max(wait, r.all_first.getTime() + LOCK_MS - Date.now());
    return Math.max(0, wait);
  }
  const f = fails.get(key);
  if (!f) return 0;
  const left = f.lockedUntil - Date.now();
  if (left > 0) return left;
  if (Date.now() - f.first > LOCK_MS) fails.delete(key);
  return 0;
}

export async function recordFail(key: string): Promise<{ locked: boolean }> {
  if (dbConfigured()) {
    await query("INSERT INTO hq_login_attempts (ip_hash, success) VALUES ($1, false)", [key]);
    return { locked: (await lockedFor(key)) > 0 };
  }
  const now = Date.now();
  let f = fails.get(key);
  if (!f || now - f.first > LOCK_MS) f = { count: 0, first: now, lockedUntil: 0 };
  f.count += 1;
  if (f.count >= LOCK_AFTER_FAILS) f.lockedUntil = now + LOCK_MS;
  fails.set(key, f);
  return { locked: f.lockedUntil > now };
}

export async function clearFails(key: string): Promise<void> {
  fails.delete(key);
  if (dbConfigured()) await query("INSERT INTO hq_login_attempts (ip_hash, success) VALUES ($1, true)", [key]);
}
