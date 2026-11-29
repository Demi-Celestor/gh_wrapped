import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Let crawlers index stories (that's the whole viral loop) but skip API/OG. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/og/"],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
