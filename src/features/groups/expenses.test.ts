import { describe, expect, it } from "vitest";

import { buildEqualExpenseShares, normalizeCreateExpenseInput, parseAmountToCents, type CreateExpenseFormValues } from "./schemas";

const baseInput: CreateExpenseFormValues = {
  groupId: "group-1",
  title: "  西湖晚餐  ",
  amount: "386.5",
  category: "food",
  paidByMemberId: "member-1",
  participantMemberIds: ["member-1", "member-2", "member-2", "member-3"],
  date: "2026-08-05",
  note: "  大家一起吃饭  ",
};

describe("parseAmountToCents", () => {
  it("converts yuan input to integer cents without floating point drift", () => {
    expect(parseAmountToCents("386.5")).toBe(38650);
    expect(parseAmountToCents("12")).toBe(1200);
    expect(parseAmountToCents("0.01")).toBe(1);
  });

  it("rejects invalid money formats", () => {
    expect(() => parseAmountToCents("0")).toThrow("金额必须大于 0");
    expect(() => parseAmountToCents("12.345")).toThrow("金额最多支持两位小数");
    expect(() => parseAmountToCents("abc")).toThrow("请输入有效金额");
  });
});

describe("normalizeCreateExpenseInput", () => {
  it("trims text, converts amount to cents and deduplicates participants", () => {
    const result = normalizeCreateExpenseInput(baseInput);

    expect(result.title).toBe("西湖晚餐");
    expect(result.amountCents).toBe(38650);
    expect(result.note).toBe("大家一起吃饭");
    expect(result.participantMemberIds).toEqual(["member-1", "member-2", "member-3"]);
  });

  it("requires at least one participant", () => {
    expect(() => normalizeCreateExpenseInput({ ...baseInput, participantMemberIds: [] })).toThrow("至少选择 1 位参与人");
  });

  it("converts empty note to null", () => {
    const result = normalizeCreateExpenseInput({ ...baseInput, note: "   " });

    expect(result.note).toBeNull();
  });
});

describe("buildEqualExpenseShares", () => {
  it("splits cents evenly and distributes remainder deterministically", () => {
    expect(buildEqualExpenseShares(100, ["a", "b", "c"])).toEqual([
      { memberId: "a", shareAmountCents: 34 },
      { memberId: "b", shareAmountCents: 33 },
      { memberId: "c", shareAmountCents: 33 },
    ]);
  });

  it("preserves exact total cents", () => {
    const shares = buildEqualExpenseShares(38650, ["a", "b", "c"]);
    const total = shares.reduce((sum, share) => sum + share.shareAmountCents, 0);

    expect(total).toBe(38650);
  });
});
