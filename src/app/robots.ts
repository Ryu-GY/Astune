import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/", "/account", "/me/", "/login", "/s/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
