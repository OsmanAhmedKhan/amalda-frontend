import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AMALDA Legal — Defensible Legal Intelligence",
    short_name: "AMALDA Legal",
    description:
      "Enterprise multi-agent legal document analysis, risk auditing, and redlines engineered by Osman Ahmed Khan.",
    start_url: "/",
    display: "standalone",
    background_color: "#EBEBEF",
    theme_color: "#000000",
    orientation: "portrait-primary",
    categories: ["business", "productivity", "legal"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
