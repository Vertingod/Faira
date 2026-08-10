import { describe, expect, it } from "vitest";

import { calculateSettlement, simplifyTransfers, type SettlementInput } from "./settlement";

const input: SettlementInput = {
  members: [
    { id: "li", name: "小李" },
    { id: "wang", name: "小王" },
    { id: "zhang", name: "小张" },
  ],
  expenses: [
    {
      id: "dinner",
      amountCents: 30000,
      paidByMemberId: "li",
      participants: [
        { memberId: "li", shareAmountCents: 10000 },
        { memberId: "wang", shareAmountCents: 10000 },
        { memberId: "zhang", shareAmountCents: 10000 },
      ],
    },
    {
      id: "taxi",
      amountCents: 6000,
      paidByMemberId: "wang",
      participants: [
        { memberId: "wang", shareAmountCents: 3000 },
        { memberId: "zhang", shareAmountCents: 3000 },
      ],
    },
  ],
};

describe("calculateSettlement", () => {
  it("calculates paid, owed and net balance in integer cents", () => {
    const result = calculateSettlement(input);

    expect(result.totalAmountCents).toBe(36000);
    expect(result.memberBalances).toEqual([
      { memberId: "li", name: "小李", paidCents: 30000, owedCents: 10000, netCents: 20000 },
      { memberId: "wang", name: "小王", paidCents: 6000, owedCents: 13000, netCents: -7000 },
      { memberId: "zhang", name: "小张", paidCents: 0, owedCents: 13000, netCents: -13000 },
    ]);
  });

  it("creates the shortest practical transfer path from debtors to creditors", () => {
    const result = calculateSettlement(input);

    expect(result.transfers).toEqual([
      { fromMemberId: "zhang", fromName: "小张", toMemberId: "li", toName: "小李", amountCents: 13000 },
      { fromMemberId: "wang", fromName: "小王", toMemberId: "li", toName: "小李", amountCents: 7000 },
    ]);
  });

  it("keeps total net balance at zero", () => {
    const result = calculateSettlement(input);
    const netTotal = result.memberBalances.reduce((sum, member) => sum + member.netCents, 0);

    expect(netTotal).toBe(0);
  });
});

describe("simplifyTransfers", () => {
  it("ignores zero balances and preserves exact transfer total", () => {
    const transfers = simplifyTransfers([
      { memberId: "a", name: "A", netCents: 0 },
      { memberId: "b", name: "B", netCents: -333 },
      { memberId: "c", name: "C", netCents: 333 },
    ]);

    expect(transfers).toEqual([
      { fromMemberId: "b", fromName: "B", toMemberId: "c", toName: "C", amountCents: 333 },
    ]);
  });
});
