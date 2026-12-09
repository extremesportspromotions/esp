/** "Download CSV" of the whole CV Bank, as a manual backup. Signed in only; logged (no contents in the log). */
import { callerHash, isOwner } from "@/lib/hq/auth";
import { dbConfigured } from "@/lib/db";
import { INSURANCE_LABEL, KIND_LABEL, TAG_LABEL, VETTING_LABEL, allCvsForExport, cvSportLabels, isoDay } from "@/lib/hq/cvbank";
import { detailFromRow, detailRows, hasDetailColumns } from "@/lib/hq/cvDetailShared";
import { logAction } from "@/lib/hq/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Quote every cell; neutralise spreadsheet formulas (=, +, -, @ at the start).
const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(): Promise<Response> {
  if (!(await isOwner()) || !dbConfigured()) return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
  const rows = await allCvsForExport();
  const withDetail = rows.length > 0 && hasDetailColumns(rows[0]);
  const detailHead = withDetail ? detailRows(detailFromRow(rows[0])).map((d) => d.k) : [];
  const head = [
    "Type", "Name", "Contact person", "Sports", "Town", "Region", "Postcode", "Email", "Phone", "Website", "Qualifications",
    "Insurance", "Insurance ends", "Group size", "Prices", "Teaching style", "Suits", "Tags", "Vetted or lead",
    "Agreed to matching", "Times used", "Last used", "Last contact", "Review by", "Latest note", "Test data", ...detailHead,
  ];
  const lines = rows.map((r) =>
    [
      KIND_LABEL[r.kind], r.name, r.contact_person, cvSportLabels(r.sport_ids), r.town, r.region, r.postcode, r.email, r.phone,
      r.website, r.qualifications, INSURANCE_LABEL[r.insurance_status], r.insurance_expiry ? isoDay(r.insurance_expiry) : "",
      r.group_capacity ?? "", r.price_note, r.teaching_style, r.suits_notes, r.tags.map((t) => TAG_LABEL[t]).join("; "),
      VETTING_LABEL[r.vetting], r.agreed_to_matching == null ? "Not known" : r.agreed_to_matching ? "Yes" : "No", r.times_used,
      r.last_used_at?.toISOString() ?? "", r.last_contact_at.toISOString(), r.review_by.toISOString(), r.latest_note ?? "",
      r.is_test ? "Yes" : "",
      ...(withDetail ? detailRows(detailFromRow(r)).map((d) => d.v ?? "") : []),
    ].map(cell).join(","),
  );
  await logAction("cv_exported", await callerHash(), { card: "c1", entityType: "cv", detail: `${rows.length} entries` });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(`\ufeff${[head.map(cell).join(","), ...lines].join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="esp-cv-bank-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
