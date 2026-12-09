/**
 * Hands a signed-in owner a short-lived presigned upload URL for ONE CV file, straight into the private
 * Blob store. Signed out (or uploads not set up) = plain 404. The real file contents are checked again in
 * the save action (src/lib/hq/cvFiles.ts) before the entry is saved.
 */
import { isOwner } from "@/lib/hq/auth";
import { CV_MAX_BYTES, CV_PATH_RE, CV_TYPES, cvUploadsEnabled } from "@/lib/hq/cvFiles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });

function sameOrigin(req: Request): boolean {
  try {
    const origin = new URL(req.headers.get("origin") ?? "").host;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    return origin !== "" && origin === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!(await isOwner()) || !cvUploadsEnabled()) return notFound();
  if (!sameOrigin(req)) return Response.json({ error: "Not allowed" }, { status: 403 });
  const { issueSignedToken } = await import("@vercel/blob");
  const { handleUploadPresigned } = await import("@vercel/blob/client");
  try {
    const body = await req.json();
    if (body?.type !== "blob.generate-presigned-url") throw new Error("Not allowed");
    const json = await handleUploadPresigned({
      body,
      request: req,
      webhookPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY || "not-used-no-callbacks",
      getSignedToken: async (pathname, _payload, multipart) => {
        if (multipart || !CV_PATH_RE.test(pathname)) throw new Error("Not allowed");
        const validUntil = Date.now() + 10 * 60_000;
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          allowedContentTypes: CV_TYPES,
          maximumSizeInBytes: CV_MAX_BYTES,
          validUntil,
        });
        return {
          token,
          urlOptions: { allowedContentTypes: CV_TYPES, maximumSizeInBytes: CV_MAX_BYTES, addRandomSuffix: true, allowOverwrite: false, validUntil },
        };
      },
    });
    return Response.json(json);
  } catch {
    return Response.json({ error: "Upload refused" }, { status: 400 });
  }
}

export function GET(): Response {
  return notFound();
}
