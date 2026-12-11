import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Astune · 태어난 순간, 나의 별",
    short_name: "Astune",
    description: "태어난 순간 머리 위에 있던 나의 별을 찾아요.",
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5ee",
    theme_color: "#f7f5ee",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
