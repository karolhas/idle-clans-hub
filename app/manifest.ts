import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Idle Clans Hub",
    short_name: "Idle Clans Hub",
    description:
      "Search players and clans, compare rankings, plan your skills and track the market in Idle Clans.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#031111",
    theme_color: "#002020",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
