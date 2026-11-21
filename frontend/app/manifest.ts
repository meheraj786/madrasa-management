import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "মাদরাসা তালীমুল ইসলাম | প্রশাসন",
    short_name: "মাদরাসা",
    description: "মাদরাসা ব্যবস্থাপনা প্রশাসনিক প্যানেল",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#effcf5",
    theme_color: "#0b6b4e",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
