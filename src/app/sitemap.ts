import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";
import { starEntries } from "@/lib/stars/encyclopedia";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/readings/preview", "/compatibility", "/horoscope", "/tonight", "/stars"]
    .map(path => ({ url: `${SITE_URL}${path}`, changeFrequency: path === "/horoscope" ? "daily" as const : "weekly" as const, priority: path ? 0.8 : 1 }));
  return [...pages, ...starEntries().map(star => ({ url: `${SITE_URL}/stars/${star.hipId}`, changeFrequency: "monthly" as const, priority: 0.6 }))];
}
