import type { MemberBalance, Transfer } from "./settlement";

export type SettlementPosterData = {
  groupName: string;
  scenarioLabel: string;
  currency: string;
  generatedDate: string;
  totalAmountCents: number;
  averageAmountCents: number;
  memberBalances: MemberBalance[];
  hiddenMemberCount: number;
  transfers: Transfer[];
  hiddenTransferCount: number;
};

export type CreateSettlementPosterDataInput = {
  groupName: string;
  scenarioLabel: string;
  currency: string;
  generatedDate: string;
  totalAmountCents: number;
  averageAmountCents: number;
  memberBalances: MemberBalance[];
  transfers: Transfer[];
  maxMembers?: number;
  maxTransfers?: number;
};

export function createSettlementPosterData(input: CreateSettlementPosterDataInput): SettlementPosterData {
  const maxMembers = input.maxMembers ?? 6;
  const maxTransfers = input.maxTransfers ?? 5;
  const sortedBalances = [...input.memberBalances].sort(
    (a, b) => Math.abs(b.netCents) - Math.abs(a.netCents) || b.netCents - a.netCents || a.name.localeCompare(b.name, "zh-CN"),
  );
  const sortedTransfers = [...input.transfers].sort(
    (a, b) => b.amountCents - a.amountCents || a.fromName.localeCompare(b.fromName, "zh-CN"),
  );

  return {
    groupName: input.groupName,
    scenarioLabel: input.scenarioLabel,
    currency: input.currency,
    generatedDate: input.generatedDate,
    totalAmountCents: input.totalAmountCents,
    averageAmountCents: input.averageAmountCents,
    memberBalances: sortedBalances.slice(0, maxMembers),
    hiddenMemberCount: Math.max(sortedBalances.length - maxMembers, 0),
    transfers: sortedTransfers.slice(0, maxTransfers),
    hiddenTransferCount: Math.max(sortedTransfers.length - maxTransfers, 0),
  };
}

export function buildSettlementPosterFileName(groupName: string, date: string) {
  const safeGroupName = groupName
    .trim()
    .replace(/[\/:*?"<>|]+/g, "-")
    .replace(/s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return "faira-" + (safeGroupName || "settlement") + "-" + date + ".png";
}


export function downloadDataUrl(dataUrl: string, fileName: string, documentRef: Document = document) {
  const link = documentRef.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.rel = "noopener";
  link.style.display = "none";

  documentRef.body.appendChild(link);
  link.click();
  link.remove();
}
