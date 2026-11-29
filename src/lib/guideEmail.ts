import { sports } from "@/data/sports";
import { getGuidesBySport } from "@/lib/guides";
import { getHubSummaries, hubHref } from "@/lib/hubs";
import { emailButton, emailEsc, emailLayout, emailPara, EMAIL_COLOURS } from "@/lib/emailLayout";

export const SITE = "https://www.extremesportspromotions.com";

const GUIDE_PATH = /^\/guides\/[a-z0-9-]+$/i;

export type GuideLink = { title: string; url: string };

export type GuideEmailSet = {
  name: string;
  sportId: string;
  /** Absolute URL for the main button: the sport hub, or the beginner guide if there is no hub. */
  buttonUrl: string;
  guides: GuideLink[];
};

function matchSport(value: string) {
  const c = value.trim();
  if (!c) return undefined;
  const lower = c.toLowerCase();
  return sports.find(
    (s) =>
      s.id === c ||
      s.id.toLowerCase() === lower ||
      s.name === c ||
      s.name.toLowerCase() === lower ||
      (s.mapLabel != null && (s.mapLabel === c || s.mapLabel.toLowerCase() === lower)),
  );
}

function candidates(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.filter((item): item is string => typeof item === "string");
  if (typeof raw === "string") return [raw];
  return [];
}

/**
 * Published guides for a sport, in the same order as the sport hub pathway
 * (beginner first, then later steps). Any published guide for that sport that
 * is not yet on the hub is added at the end, so new articles are included
 * automatically. Drafts are excluded by getGuidesBySport.
 */
export function publishedGuidesForSport(sportId: string): GuideLink[] {
  const published = getGuidesBySport(sportId);
  const hub = getHubSummaries().find((h) => h.sport === sportId);
  const leftover = new Map(published.map((g) => [g.slug, g]));
  const ordered: GuideLink[] = [];
  if (hub) {
    for (const slug of hub.slugs) {
      const guide = leftover.get(slug);
      if (!guide) continue;
      leftover.delete(slug);
      ordered.push({ title: guide.title, url: `${SITE}/guides/${guide.slug}` });
    }
  }
  for (const guide of leftover.values()) {
    ordered.push({ title: guide.title, url: `${SITE}/guides/${guide.slug}` });
  }
  return ordered;
}

/**
 * Match a chosen sport against sports.ts (id, name or map label).
 * If a list is supplied, the first valid sport is used.
 * Returns null when there is no sport, none match, or there is nothing to send
 * (no hub and no published guides).
 */
export function resolveEnquiryGuideSet(raw: unknown): GuideEmailSet | null {
  let sport;
  for (const value of candidates(raw)) {
    sport = matchSport(value);
    if (sport) break;
  }
  if (!sport) return null;

  const guides = publishedGuidesForSport(sport.id);
  const hub = getHubSummaries().find((h) => h.sport === sport.id);
  const beginnerPath = GUIDE_PATH.test(sport.guide) ? sport.guide : "";
  const beginnerPublished = beginnerPath
    ? guides.some((g) => g.url === `${SITE}${beginnerPath}`)
    : false;

  let buttonUrl = "";
  if (hub) buttonUrl = `${SITE}${hubHref(sport.id)}`;
  else if (beginnerPublished) buttonUrl = `${SITE}${beginnerPath}`;
  else if (guides[0]) buttonUrl = guides[0].url;

  if (!buttonUrl) return null;

  return { name: sport.name, sportId: sport.id, buttonUrl, guides };
}

export function guideEmailSubject(sportName: string): string {
  return `Your full guide to ${sportName}`;
}

/**
 * Second student email, sent after the enquiry auto-reply: the sport hub
 * (or the beginner guide if there is no hub) plus every published guide for
 * that sport, in hub pathway order.
 */
export function guideEmail(firstName: string, set: GuideEmailSet) {
  const greeting = firstName ? `Hi ${firstName},` : "Hi,";
  const subject = guideEmailSubject(set.name);
  const intro = `While we find your coach, here's everything we've written on ${set.name}: what to expect, how to progress and how to get started.`;
  const signoff = "Matthew\nExtreme Sports Promotions\nhttps://www.extremesportspromotions.com";
  const buttonLabel = `Your full guide to ${set.name}`;

  const textGuides =
    set.guides.length > 0
      ? "The guides:\n\n" + set.guides.map((g) => `${g.title}\n${g.url}`).join("\n\n")
      : "";
  const text = [
    greeting,
    intro,
    `${buttonLabel}:\n${set.buttonUrl}`,
    textGuides,
    signoff,
  ]
    .filter(Boolean)
    .join("\n\n");

  const siteLink = `<a href="${SITE}" style="color:${EMAIL_COLOURS.navy}">www.extremesportspromotions.com</a>`;
  const listHtml =
    set.guides.length === 0
      ? ""
      : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 16px">${set.guides
          .map((g, i) => {
            const pad = i === 0 ? "0 0 8px" : "8px 0";
            return `<tr><td style="padding:${pad};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45">
<a href="${emailEsc(g.url)}" style="color:${EMAIL_COLOURS.navy};text-decoration:underline">${emailEsc(g.title)}</a>
</td></tr>`;
          })
          .join("")}</table>`;

  const body = [
    emailPara(emailEsc(greeting)),
    emailPara(emailEsc(intro)),
    emailButton(set.buttonUrl, buttonLabel),
    emailPara(`Or paste this link into your browser:<br><a href="${emailEsc(set.buttonUrl)}" style="color:${EMAIL_COLOURS.navy};word-break:break-all">${emailEsc(set.buttonUrl)}</a>`),
    listHtml,
    emailPara(emailEsc(signoff).replace(/\n/g, "<br>").replace(SITE, siteLink), "margin:18px 0 14px"),
  ].join("");

  const html = emailLayout({
    title: subject,
    body,
    footer: `Extreme Sports Promotions · <a href="${SITE}" style="color:#ffffff;text-decoration:underline">www.extremesportspromotions.com</a>`,
  });
  return { subject, text, html };
}
