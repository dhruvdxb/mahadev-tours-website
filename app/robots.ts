import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // The public catalogue serves its WebP photos through this one GET route.
      allow: ["/", "/api/tour-images/"],
      disallow: ["/admin", "/api/", "/visitor-preview"],
    },
    sitemap: siteUrl + "/sitemap.xml",
  };
}
