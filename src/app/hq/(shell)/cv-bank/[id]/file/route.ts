/** Opens an entry's CV file from the private Blob store. Signed in only; logged. Never a public link. */
import { callerHash, isOwner } from "@/lib/hq/auth";
import { dbConfigured } from "@/lib/db";
import { getCv } from "@/lib/hq/cvbank";
import { cvFilesReadable, openCvFile } from "@/lib/hq/cvFiles";
import { logAction } from "@/lib/hq/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!(await isOwner()) || !dbConfigured() || !cvFilesReadable()) return notFound();
  const { id } = await ctx.params;
  const cv = await getCv(id);
  if (!cv?.cv_file_path) return notFound();
  const stream = await openCvFile(cv.cv_file_path);
  if (!stream) return notFound();
  // ?p=1 is the gallery thumbnail fetch. Same sign-in check, same private store, but it isn't "opened a CV file",
  // so it is not written to the activity log (that would add a line per card every time the gallery is viewed).
  const preview = new URL(req.url).searchParams.get("p") === "1";
  if (!preview) await logAction("cv_file_opened", await callerHash(), { card: "c1", entityType: "cv", entityId: cv.id });
  const ext = cv.cv_file_type === "application/pdf" ? "pdf" : cv.cv_file_type === "image/png" ? "png" : "jpg";
  return new Response(stream, {
    headers: {
      "Content-Type": cv.cv_file_type ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="cv.${ext}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
