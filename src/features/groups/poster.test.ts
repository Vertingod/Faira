import { describe, expect, it, vi } from "vitest";

import { buildSettlementPosterFileName, createSettlementPosterData, downloadDataUrl } from "./poster";

describe("createSettlementPosterData", () => {
  it("keeps the poster compact by sorting balances and limiting visible rows", () => {
    const poster = createSettlementPosterData({
      groupName: "杭州三日游",
      scenarioLabel: "旅行",
      currency: "CNY",
      generatedDate: "2026-08-05",
      totalAmountCents: 120000,
      averageAmountCents: 40000,
      memberBalances: [
        { memberId: "a", name: "小王", paidCents: 30000, owedCents: 40000, netCents: -10000 },
        { memberId: "b", name: "小李", paidCents: 90000, owedCents: 40000, netCents: 50000 },
        { memberId: "c", name: "小张", paidCents: 0, owedCents: 40000, netCents: -40000 },
        { memberId: "d", name: "小赵", paidCents: 0, owedCents: 0, netCents: 0 },
        { memberId: "e", name: "小陈", paidCents: 0, owedCents: 0, netCents: 0 },
      ],
      transfers: [
        { fromMemberId: "c", fromName: "小张", toMemberId: "b", toName: "小李", amountCents: 40000 },
        { fromMemberId: "a", fromName: "小王", toMemberId: "b", toName: "小李", amountCents: 10000 },
        { fromMemberId: "d", fromName: "小赵", toMemberId: "b", toName: "小李", amountCents: 1 },
      ],
      maxMembers: 3,
      maxTransfers: 2,
    });

    expect(poster.memberBalances.map((member) => member.name)).toEqual(["小李", "小张", "小王"]);
    expect(poster.hiddenMemberCount).toBe(2);
    expect(poster.transfers.map((transfer) => transfer.amountCents)).toEqual([40000, 10000]);
    expect(poster.hiddenTransferCount).toBe(1);
  });
});

describe("buildSettlementPosterFileName", () => {
  it("creates a safe image filename from group name and date", () => {
    expect(buildSettlementPosterFileName("杭州/三日游:AA", "2026-08-05")).toBe("faira-杭州-三日游-AA-2026-08-05.png");
  });
});


describe("downloadDataUrl", () => {
  it("attaches a hidden anchor before clicking so browser downloads are reliable", () => {
    const bodyChildren: unknown[] = [];
    const link = {
      download: "",
      href: "",
      rel: "",
      removed: false,
      style: { display: "" },
      click: vi.fn(),
      remove: vi.fn(function remove(this: { removed: boolean }) {
        this.removed = true;
      }),
    };
    const documentRef = {
      createElement: vi.fn(() => link),
      body: {
        appendChild: vi.fn((node: unknown) => {
          bodyChildren.push(node);
          return node;
        }),
      },
    } as unknown as Document;

    downloadDataUrl("data:image/png;base64,abc", "faira-test.png", documentRef);

    expect(documentRef.createElement).toHaveBeenCalledWith("a");
    expect(link.download).toBe("faira-test.png");
    expect(link.href).toBe("data:image/png;base64,abc");
    expect(link.rel).toBe("noopener");
    expect(link.style.display).toBe("none");
    expect(documentRef.body.appendChild).toHaveBeenCalledWith(link);
    expect(link.click).toHaveBeenCalledOnce();
    expect(link.remove).toHaveBeenCalledOnce();
    expect(bodyChildren).toEqual([link]);
  });
});
