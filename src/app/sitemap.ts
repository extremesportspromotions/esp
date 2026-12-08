import type { MetadataRoute } from "next";
import { getAllGuides } from "@/lib/guides";
import { sports } from "@/data/sports";
import { absoluteUrl } from "@/lib/site";
import { getHubSummaries } from "@/lib/hubs";

export default function sitemap(): MetadataRoute.Sitemap {
  const guides = getAllGuides();
  const latest = guides[0] ? new Date(guides[0].updated ?? guides[0].date) : new Date();
  return [
    { url: absoluteUrl("/"), lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/find-a-coach"), lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/guides"), lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/guides/library"), lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/health"), lastModified: new Date("2026-10-25"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/shop"), lastModified: new Date("2026-10-21"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), lastModified: new Date("2026-09-26"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), lastModified: new Date("2026-10-06"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/refunds"), lastModified: new Date("2026-11-04"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/about"), lastModified: new Date("2026-11-04"), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/group-bookings"), lastModified: new Date("2026-11-28"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/promotions"), lastModified: new Date("2026-11-12"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/books"), lastModified: new Date("2026-12-03"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/films"), lastModified: new Date("2026-12-03"), changeFrequency: "monthly", priority: 0.6 },
    ...guides.map((g) => ({
      url: absoluteUrl(`/guides/${g.slug}`),
      lastModified: new Date(g.updated ?? g.date),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...getHubSummaries().map((h) => ({
      url: absoluteUrl(h.href),
      lastModified: latest,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...sports.map((s) => ({
      url: absoluteUrl(`/guides/sport/${s.id}`),
      lastModified: latest,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
