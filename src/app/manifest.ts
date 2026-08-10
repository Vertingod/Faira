import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Faira · 旅行聚会 AA 小秘书",
    short_name: "Faira",
    description: "旅行聚会，分得清。",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F7F8FF",
    theme_color: "#4F46E5",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
