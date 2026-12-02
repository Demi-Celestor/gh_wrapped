import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Sitemap: landing + demo story + battle entry. Real user stories are discovered
 * via shared links (and unfurl with personalized OG cards) — we don't
 * enumerate every username that's ever been wrapped.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.url,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE.url}/wrapped/demo`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE.url}/battle`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];
}
