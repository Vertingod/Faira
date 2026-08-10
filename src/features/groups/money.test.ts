import { describe, expect, it } from "vitest";

import { formatCentsForPreview } from "./money";

describe("formatCentsForPreview", () => {
  it("formats CNY integer cents as two-decimal yuan", () => {
    expect(formatCentsForPreview(38650, "CNY")).toBe("¥386.50");
    expect(formatCentsForPreview(1200000, "CNY")).toBe("¥12,000.00");
  });

  it("keeps non-CNY currency code in front", () => {
    expect(formatCentsForPreview(12345, "USD")).toBe("USD 123.45");
  });
});
