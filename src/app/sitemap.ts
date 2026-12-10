import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/water-bodies",
    "/our-work",
    "/updates",
    "/gallery",
    "/crowdfunding",
    "/donate",
    "/contact",
    "/privacy",
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
