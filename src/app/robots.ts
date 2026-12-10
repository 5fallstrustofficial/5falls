import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Sign-in pages are left crawlable so search engines can see their "noindex" tag
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/auth/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
