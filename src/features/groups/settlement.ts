export type SettlementMemberInput = {
  id: string;
  name: string;
};

export type SettlementParticipantInput = {
  memberId: string;
  shareAmountCents: number;
};

export type SettlementExpenseInput = {
  id: string;
  amountCents: number;
  paidByMemberId: string;
  participants: SettlementParticipantInput[];
};

export type SettlementInput = {
  members: SettlementMemberInput[];
  expenses: SettlementExpenseInput[];
};

export type MemberBalance = {
  memberId: string;
  name: string;
  paidCents: number;
  owedCents: number;
  netCents: number;
};

export type Transfer = {
  fromMemberId: string;
  fromName: string;
  toMemberId: string;
  toName: string;
  amountCents: number;
};

export type SettlementResult = {
  totalAmountCents: number;
  averageAmountCents: number;
  memberBalances: MemberBalance[];
  transfers: Transfer[];
};

type BalanceForTransfer = {
  memberId: string;
  name: string;
  netCents: number;
};

function assertIntegerCents(value: number, label: string) {
  if (!Number.isInteger(value)) {
    throw new Error(label + " 必须是整数分");
  }
}

export function simplifyTransfers(balances: BalanceForTransfer[]): Transfer[] {
  const creditors = balances
    .filter((balance) => balance.netCents > 0)
    .map((balance) => ({ ...balance, remainingCents: balance.netCents }))
    .sort((a, b) => b.remainingCents - a.remainingCents || a.name.localeCompare(b.name, "zh-CN"));

  const debtors = balances
    .filter((balance) => balance.netCents < 0)
    .map((balance) => ({ ...balance, remainingCents: -balance.netCents }))
    .sort((a, b) => b.remainingCents - a.remainingCents || a.name.localeCompare(b.name, "zh-CN"));

  const transfers: Transfer[] = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const amountCents = Math.min(creditor.remainingCents, debtor.remainingCents);

    if (amountCents > 0) {
      transfers.push({
        fromMemberId: debtor.memberId,
        fromName: debtor.name,
        toMemberId: creditor.memberId,
        toName: creditor.name,
        amountCents,
      });
    }

    creditor.remainingCents -= amountCents;
    debtor.remainingCents -= amountCents;

    if (creditor.remainingCents === 0) {
      creditorIndex += 1;
    }

    if (debtor.remainingCents === 0) {
      debtorIndex += 1;
    }
  }

  return transfers;
}

export function calculateSettlement(input: SettlementInput): SettlementResult {
  const balanceByMemberId = new Map<string, MemberBalance>();

  for (const member of input.members) {
    balanceByMemberId.set(member.id, {
      memberId: member.id,
      name: member.name,
      paidCents: 0,
      owedCents: 0,
      netCents: 0,
    });
  }

  let totalAmountCents = 0;

  for (const expense of input.expenses) {
    assertIntegerCents(expense.amountCents, "支出金额");
    totalAmountCents += expense.amountCents;

    const payer = balanceByMemberId.get(expense.paidByMemberId);

    if (payer) {
      payer.paidCents += expense.amountCents;
    }

    for (const participant of expense.participants) {
      assertIntegerCents(participant.shareAmountCents, "分摊金额");
      const member = balanceByMemberId.get(participant.memberId);

      if (member) {
        member.owedCents += participant.shareAmountCents;
      }
    }
  }

  const memberBalances = input.members.map((member) => {
    const balance = balanceByMemberId.get(member.id)!;
    return {
      ...balance,
      netCents: balance.paidCents - balance.owedCents,
    };
  });

  return {
    totalAmountCents,
    averageAmountCents: input.members.length > 0 ? Math.round(totalAmountCents / input.members.length) : 0,
    memberBalances,
    transfers: simplifyTransfers(memberBalances),
  };
}
