import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SlangDaily",
    short_name: "SlangDaily",
    description: "Her gün gerçek İngilizce argo ve günlük konuşma ifadeleri.",
    lang: "tr",
    display: "standalone",
    start_url: "/",
    background_color: "#0E0E0E",
    theme_color: "#C6F432",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
