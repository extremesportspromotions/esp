/** Opens an entry's CV file from the private Blob store. Signed in only; logged. Never a public link. */
import { callerHash, isOwner } from "@/lib/hq/auth";
import { dbConfigured } from "@/lib/db";
import { getCv } from "@/lib/hq/cvbank";
import { cvUploadsEnabled } from "@/lib/hq/cvFiles";
import { logAction } from "@/lib/hq/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!(await isOwner()) || !dbConfigured() || !cvUploadsEnabled()) return notFound();
  const { id } = await ctx.params;
  const cv = await getCv(id);
  if (!cv?.cv_file_path) return notFound();
  const { get } = await import("@vercel/blob");
  const r = await get(cv.cv_file_path, { access: "private", useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return notFound();
  await logAction("cv_file_opened", await callerHash(), { card: "c1", entityType: "cv", entityId: cv.id });
  const ext = cv.cv_file_type === "application/pdf" ? "pdf" : cv.cv_file_type === "image/png" ? "png" : "jpg";
  return new Response(r.stream, {
    headers: {
      "Content-Type": cv.cv_file_type ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="cv.${ext}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
