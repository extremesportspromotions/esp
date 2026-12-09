import "server-only";
import { sniff } from "@/lib/clubUploads";

/**
 * Optional CV file (PDF, JPEG or PNG up to 5 MB) for a CV Bank entry, kept in the PRIVATE Vercel Blob
 * store. The browser uploads straight to the store with a short-lived presigned URL that only a signed-in
 * owner can get (/hq/cv-bank/upload). The server then checks the real first bytes and size here before
 * the entry is saved. Files are only ever read back through /hq/cv-bank/<id>/file, which needs sign-in.
 */
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const CV_EXT_TYPE: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };
export const CV_PATH_RE = /^hq-cvbank\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-[A-Za-z0-9]+)?\.(pdf|jpg|png)$/;

export function cvUploadsEnabled(): boolean {
  return !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

/** Checks an uploaded file. Anything that fails is removed from the store. */
export async function checkCvFile(raw: string): Promise<{ ok: true; path: string; type: string; size: number } | { ok: false }> {
  if (!cvUploadsEnabled()) return { ok: false };
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false };
  }
  const pathname = u.pathname.replace(/^\//, "");
  if (u.protocol !== "https:" || !/^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/i.test(u.host) || !CV_PATH_RE.test(pathname)) {
    return { ok: false };
  }
  const { get, del } = await import("@vercel/blob");
  const r = await get(u.toString(), { access: "private", useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return { ok: false };
  const reader = r.stream.getReader();
  const first = await reader.read().catch(() => ({ value: undefined }));
  await reader.cancel().catch(() => {});
  const ext = pathname.split(".").pop()!;
  const type = sniff(first.value ?? new Uint8Array());
  if (r.blob.size > CV_MAX_BYTES || !type || type !== CV_EXT_TYPE[ext]) {
    await del(u.toString()).catch(() => {});
    return { ok: false };
  }
  return { ok: true, path: u.toString(), type, size: r.blob.size };
}

export async function removeCvFile(path: string | null): Promise<void> {
  if (!path || !cvUploadsEnabled()) return;
  const { del } = await import("@vercel/blob");
  await del(path).catch(() => {});
}
