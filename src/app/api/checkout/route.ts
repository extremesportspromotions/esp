import { matchFeeCharge } from "@/lib/matchFees";
import { dbConfigured, withTimeout } from "@/lib/db";
import { isUuid, savePaymentSession } from "@/lib/hq/bookings";

/**
 * Creates a Stripe Checkout Session for the ESP match fee, after the enquiry
 * has been sent. The price comes from MATCH_FEE_PRICES via matchFeeCharge, never the browser:
 * the browser sends only the fee key and, for group bookings, the number of people, which is
 * validated here and multiplied by the server's own £19.99 (1999 pence) per person.
 * Needs STRIPE_SECRET_KEY (a restricted key with Checkout Sessions: Write).
 */
export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set([
  "www.extremesportspromotions.com",
  "extremesportspromotions.com",
  "esp-lemon.vercel.app",
  "localhost:3000",
]);
const EMAIL_RE = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;

const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function textOf(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: Request): Promise<Response> {
  const origin = req.headers.get("origin") ?? "";
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return Response.json({ ok: false }, { status: 403 });
  }
  if (!ALLOWED_HOSTS.has(url.host)) return Response.json({ ok: false }, { status: 403 });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return Response.json({ ok: false, reason: "not-configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const feeKey = textOf(body.fee, 40);
  const charge = matchFeeCharge(feeKey, body.people);
  const email = textOf(body.email, 254);
  if (!charge.ok) return Response.json({ ok: false, reason: charge.reason }, { status: 400 });
  if (!EMAIL_RE.test(email)) return Response.json({ ok: false }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(`ip:${ip}`, 8, 10 * 60_000)) return Response.json({ ok: false }, { status: 429 });

  const base = url.host.startsWith("localhost") ? `http://${url.host}` : `https://${url.host}`;
  const name = textOf(body.name, 100);
  const sport = textOf(body.sport, 200);
  const phone = textOf(body.phone, 40);
  // Links the payment to the HQ Booking Inbox entry (optional; older pages don't send it).
  const ref = textOf(body.ref, 36);
  const hasRef = isUuid(ref);

  const form = new URLSearchParams({
    mode: "payment",
    customer_email: email,
    // quantity = number of people (always 1 for one-person fees); unit_amount = the server's own per-person price.
    "line_items[0][quantity]": String(charge.quantity),
    "line_items[0][price_data][currency]": "gbp",
    "line_items[0][price_data][unit_amount]": String(charge.unitPence),
    "line_items[0][price_data][product_data][name]": `ESP match fee: ${charge.name}`,
    "line_items[0][price_data][product_data][description]":
      "Finding and introducing your UK coach. Training is billed separately by the coach or club.",
    success_url: `${base}/enquiry/paid?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/enquiry/payment-cancelled`,
    "metadata[name]": name,
    "metadata[sport]": sport,
    "metadata[phone]": phone,
    "metadata[fee]": charge.name,
    "metadata[people]": String(charge.quantity),
    ...(hasRef ? { "metadata[ref]": ref } : {}),
    "payment_intent_data[description]": `ESP match fee: ${charge.name}${charge.quantity > 1 ? ` x ${charge.quantity} people` : ""}${sport ? ` (${sport})` : ""}${name ? ` for ${name}` : ""}`,
  });

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const data = (await res.json().catch(() => null)) as {
    id?: string;
    url?: string;
    error?: { type?: string; code?: string };
  } | null;
  if (!res.ok || !data?.url) {
    console.error("Stripe error", res.status, data?.error?.type ?? "", data?.error?.code ?? "");
    return Response.json({ ok: false }, { status: 502 });
  }
  // Best effort: remember the session for HQ. Never delays the student by more than 1.5 seconds, never fails the payment.
  if (hasRef && data.id && dbConfigured()) {
    await withTimeout(savePaymentSession(ref, data.id, feeKey, charge.totalPence), 1500).catch(() => console.error("hq_payment_link_failed"));
  }
  return Response.json({ ok: true, url: data.url });
}
