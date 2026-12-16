import { dbConfigured, withTimeout } from "@/lib/db";
import { insertBooking, isUuid, HQ_SPORTS, type BookingKind, type BookingSource, type PaymentStatus } from "@/lib/hq/bookings";
import { MATCH_FEE_PRICES } from "@/lib/matchFees";
import { PAYMENT_MODE } from "@/lib/payment";

/**
 * Copies each enquiry into the private HQ Booking Inbox. Called fire-and-forget by the public enquiry
 * form AFTER the normal FormSubmit email has gone, so it can never delay or break the visitor.
 *
 * Kept outside /api/hq on purpose: everything under /api/hq answers 404 to anyone signed out.
 * Same protections as the other public routes: origin allow-list, honeypot, per-IP limit, 8 KB body cap,
 * strict field checks. One booking per ref (repeats change nothing). It answers 204 whatever happens
 * and never echoes anything back. Sends nothing (no email, no Telegram, no Stripe).
 */
export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set([
  "www.extremesportspromotions.com",
  "extremesportspromotions.com",
  "esp-lemon.vercel.app",
  "localhost:3000",
]);

function allowedHost(host: string): boolean {
  if (ALLOWED_HOSTS.has(host)) return true;
  // Preview deployments accept their own address only (fake test data lives there).
  if (process.env.VERCEL_ENV === "preview") {
    return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].some((h) => h && h === host);
  }
  return false;
}

const MAX_BODY = 8 * 1024;
const EMAIL_RE = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const KINDS = new Set<BookingKind>(["individual", "group", "corporate"]);
const SOURCES = new Set<BookingSource>(["directory", "enquiry_form"]);
const SPORT_IDS = new Set(HQ_SPORTS.map((s) => s.id));
const AGE_BANDS = new Set(["under-18", "18-24", "25-34", "35-44", "45-54", "55-plus", ""]);

const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");

function rawCopy(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 40)) {
    if (k.startsWith("_") || typeof val !== "string") continue;
    out[k.slice(0, 60)] = text(val, 600);
  }
  return out;
}

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request): Promise<Response> {
  let host = "";
  try {
    host = new URL(req.headers.get("origin") ?? "").host;
  } catch {
    return done();
  }
  if (!allowedHost(host) || !dbConfigured()) return done();

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip, 10, 10 * 60_000)) return done();

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return done();
    body = JSON.parse(raw);
  } catch {
    return done();
  }
  if (!body || typeof body !== "object" || text(body._honey, 200)) return done();

  const ref = text(body.ref, 36);
  const name = text(body.name, 100);
  const email = text(body.email, 254);
  const sportId = text(body.sportId, 40);
  const kind = text(body.kind, 20) as BookingKind;
  const source = text(body.source, 20) as BookingSource;
  if (!isUuid(ref) || !name || !EMAIL_RE.test(email) || !KINDS.has(kind) || !SOURCES.has(source)) return done();
  if (sportId && !SPORT_IDS.has(sportId)) return done();
  const ageBand = text(body.ageBand, 20);
  if (!AGE_BANDS.has(ageBand)) return done();

  const n = Number.parseInt(text(body.groupSize, 3), 10);
  const groupSize = kind !== "individual" && Number.isInteger(n) && n >= 1 && n <= 50 ? n : null;
  // Any number of people (1 to 50) pays £19.99 per person, so no group is recorded as "quoted" any more
  // (Matthew, 16 Dec 2026: remove the 5-person limit).
  const feeKeyIn = text(body.feeKey, 40);
  const feeKey = MATCH_FEE_PRICES[feeKeyIn] ? feeKeyIn : "";
  const paymentStatus: PaymentStatus = PAYMENT_MODE === "stripe-checkout" ? "pending" : "awaiting_link";
  const under18 = ageBand === "under-18";

  try {
    await withTimeout(
      insertBooking({
        ref,
        source,
        kind,
        customerName: name,
        customerEmail: email,
        customerPhone: text(body.phone, 40),
        sportId,
        feeKey,
        groupSize,
        organisation: kind !== "individual" ? text(body.organisation, 120) : "",
        bookerType: kind !== "individual" ? text(body.booker, 60) : "",
        days: kind !== "individual" ? text(body.days, 10) : "",
        preferredDates: text(body.dates, 200),
        locationText: text(body.location, 120),
        travel: text(body.travel, 60),
        level: text(body.level, 40),
        notes: text(body.notes, 1500),
        ageBand,
        guardianName: under18 ? text(body.guardianName, 100) : "",
        guardianPhone: under18 ? text(body.guardianPhone, 40) : "",
        guardianEmail: under18 ? text(body.guardianEmail, 254) : "",
        paymentStatus,
        raw: rawCopy(body.raw),
        isTest: process.env.VERCEL_ENV !== "production",
      }),
      9000,
    );
  } catch {
    console.error("hq_intake_failed");
  }
  return done();
}
