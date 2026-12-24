/**
 * Shared corporate layout for emails ESP sends to clients: navy header with the
 * ESP logo, white body, clean sans-serif headings, light grey panels with a thin
 * grey border and a light grey footer. Matches the live corporate website
 * (white pages, neutral grey #F7F7F7, near-black text, navy #0E2141 accent, sans
 * headings, rounded navy buttons). Replaces the old cream and gold form style
 * (Matthew, 16 Dec 2026: refresh the emails to the corporate style).
 * Email-safe: table layout, inline styles only, fluid up to 600px, light scheme.
 */

export const EMAIL_COLOURS = {
  navy: "#0E2141",
  /** Small label on the navy header: light grey-white, like the site header. */
  headerLabel: "#D9DCE2",
  surface: "#F7F7F7",
  border: "#E3E5E8",
  line: "#E3E5E8",
  ink: "#1A1A1A",
  muted: "#5A6573",
  page: "#F7F7F7",
} as const;

/** Official ESP logo (white ESP on navy square). Absolute PNG URL so it loads in mail clients. */
export const ESP_LOGO_URL = "https://www.extremesportspromotions.com/icon-512.png";

/** Official ESP logo (white wordmark) for shop customer emails. Shows clearly on the navy header. */
export const ESP_SHOP_LOGO_URL = "https://www.extremesportspromotions.com/brand/esp-logo-light.png";

const C = EMAIL_COLOURS;
const SANS = "Arial,Helvetica,sans-serif";

export const emailEsc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Body paragraph. `html` must already be escaped. */
export function emailPara(html: string, extra = ""): string {
  return `<p style="margin:0 0 14px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.ink};word-break:break-word;overflow-wrap:anywhere;${extra}">${html}</p>`;
}

/** Solid navy call-to-action button, rounded like the site's "Book now" button. `href` and `label` are plain text (escaped here). */
export function emailButton(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px"><tr><td align="left" bgcolor="${C.navy}" style="background:${C.navy};border-radius:8px">
<a href="${emailEsc(href)}" style="display:inline-block;padding:12px 24px;font-family:${SANS};font-size:15px;line-height:1.2;font-weight:bold;color:#ffffff;text-decoration:none">${emailEsc(label)}</a>
</td></tr></table>`;
}

/** Section heading in bold sans-serif navy with a thin grey rule underneath. `text` is plain text. */
export function emailHeading(text: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 12px"><tr><td style="padding:0 0 6px;border-bottom:1px solid ${C.border};font-family:${SANS};font-size:17px;line-height:1.3;font-weight:bold;color:${C.navy}">${emailEsc(text)}</td></tr></table>`;
}

/** Light grey panel with a thin grey border and a navy left edge. `inner` is HTML. */
export function emailPanel(inner: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.surface}" style="margin:4px 0 16px;background:${C.surface};border:1px solid ${C.border};border-left:3px solid ${C.navy}"><tr><td style="padding:14px 16px">${inner}</td></tr></table>`;
}

/**
 * Labelled rows on a light grey panel with thin grey rules. Each row is [label HTML, value HTML, options].
 * Use `strong` for a total line.
 */
export function emailRows(rows: { label: string; value: string; strong?: boolean }[]): string {
  const body = rows
    .map((r, i) => {
      const last = i === rows.length - 1;
      const border = last ? "" : `border-bottom:1px solid ${C.line};`;
      const weight = r.strong ? "font-weight:bold;font-size:16px;" : "font-size:15px;";
      return `<tr><td style="padding:11px 14px;${border}font-family:${SANS};${weight}line-height:1.45;color:${C.ink};vertical-align:top">${r.label}</td><td align="right" style="padding:11px 14px;${border}font-family:${SANS};${weight}line-height:1.45;color:${C.ink};vertical-align:top;white-space:nowrap">${r.value}</td></tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.surface}" style="margin:4px 0 16px;border-collapse:collapse;background:${C.surface};border:1px solid ${C.border}">${body}</table>`;
}

/** Full email document. All strings are plain text except `body`, which is HTML. */
export function emailLayout(o: {
  title: string;
  kicker?: string;
  subtitle?: string;
  body: string;
  footer: string;
  logoAlt?: string;
  logoUrl?: string;
  logoWidth?: number;
  logoHeight?: number;
}): string {
  const kicker = o.kicker ?? "EXTREME SPORTS PROMOTIONS";
  const logoUrl = o.logoUrl ?? ESP_LOGO_URL;
  const logoW = o.logoWidth ?? 64;
  const logoH = o.logoHeight ?? 64;
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${emailEsc(o.title)}</title></head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${C.border};border-collapse:collapse">
<tr><td bgcolor="${C.navy}" style="background:${C.navy};padding:18px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="${logoW}" valign="middle" style="width:${logoW}px;padding:0 14px 0 0"><img src="${logoUrl}" width="${logoW}" height="${logoH}" alt="${emailEsc(o.logoAlt ?? "ESP – Extreme Sports Promotions")}" style="display:block;border:0;outline:none;width:${logoW}px;height:${logoH}px;color:#ffffff;font-family:${SANS};font-size:11px"></td>
<td valign="middle" style="font-family:${SANS}">
${kicker ? `<div style="font-size:11px;line-height:1.4;font-weight:bold;letter-spacing:1.6px;color:${C.headerLabel}">${emailEsc(kicker)}</div>` : ""}
<div style="margin-top:${kicker ? 3 : 0}px;font-family:${SANS};font-size:21px;line-height:1.25;font-weight:bold;color:#ffffff">${emailEsc(o.title)}</div>
${o.subtitle ? `<div style="margin-top:4px;font-size:12px;line-height:1.4;color:#C9CDD4">${emailEsc(o.subtitle)}</div>` : ""}
</td></tr></table>
</td></tr>
<tr><td style="padding:24px 24px 10px">${o.body}</td></tr>
<tr><td height="1" bgcolor="${C.border}" style="height:1px;line-height:1px;font-size:0;background:${C.border}">&nbsp;</td></tr>
<tr><td bgcolor="${C.surface}" align="center" style="background:${C.surface};padding:16px 20px;font-family:${SANS};font-size:12px;line-height:1.5;color:${C.muted}">${o.footer}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
