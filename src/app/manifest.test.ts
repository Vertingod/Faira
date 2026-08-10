import { describe, expect, it } from "vitest";

import manifest from "./manifest";

describe("Faira PWA manifest", () => {
  it("exposes install-friendly app metadata", () => {
    expect(manifest()).toMatchObject({
      name: "Faira · 旅行聚会 AA 小秘书",
      short_name: "Faira",
      description: "旅行聚会，分得清。",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#F7F8FF",
      theme_color: "#4F46E5",
    });
  });

  it("declares a reusable app icon", () => {
    expect(manifest().icons).toContainEqual({
      src: "/favicon.ico",
      sizes: "any",
      type: "image/x-icon",
    });
  });
});
