import { describe, expect, it } from "vitest";

import { normalizeCreateGroupInput } from "./schemas";

describe("normalizeCreateGroupInput", () => {
  it("trims names, removes blank members and defaults CNY", () => {
    const result = normalizeCreateGroupInput({
      name: "  杭州三日游  ",
      scenarioType: "travel",
      currency: " cny ",
      theme: "aurora",
      note: "  周日结算  ",
      members: [{ name: " 小王 " }, { name: "" }, { name: " 小李" }],
    });

    expect(result.name).toBe("杭州三日游");
    expect(result.members.map((member) => member.name)).toEqual(["小王", "小李"]);
    expect(result.currency).toBe("CNY");
    expect(result.note).toBe("周日结算");
  });

  it("converts empty note to null", () => {
    const result = normalizeCreateGroupInput({
      name: "火锅局",
      scenarioType: "dining",
      currency: "CNY",
      theme: "peach",
      note: "   ",
      members: [{ name: "小王" }, { name: "小李" }],
    });

    expect(result.note).toBeNull();
  });

  it("requires at least two non-empty members", () => {
    expect(() =>
      normalizeCreateGroupInput({
        name: "单人账本",
        scenarioType: "travel",
        currency: "CNY",
        theme: "aurora",
        members: [{ name: "小王" }, { name: "" }],
      }),
    ).toThrow("至少需要 2 位成员");
  });

  it("rejects duplicate member names after trimming", () => {
    expect(() =>
      normalizeCreateGroupInput({
        name: "重复成员",
        scenarioType: "team",
        currency: "CNY",
        theme: "onyx",
        members: [{ name: "小王" }, { name: " 小王 " }],
      }),
    ).toThrow("成员姓名不能重复");
  });
});
