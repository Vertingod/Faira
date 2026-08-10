import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleDollarSign, ReceiptText, Scale, Sparkles, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getScenarioMeta, getThemeMeta } from "@/features/groups/constants";
import { SettlementPosterCard } from "@/features/groups/components/settlement-poster-card";
import { formatCentsForPreview } from "@/features/groups/money";
import { createSettlementPosterData } from "@/features/groups/poster";
import { getGroupDetail } from "@/features/groups/queries";
import { calculateSettlement } from "@/features/groups/settlement";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "自动结算 · Faira",
  description: "查看 Faira 账本成员净余额和最简还款路径。",
};

export default async function SettlementPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const { group, isDemo, error } = await getGroupDetail(groupId);

  if (!group) {
    notFound();
  }

  const scenario = getScenarioMeta(group.scenario_type);
  const theme = getThemeMeta(group.theme);
  const settlement = calculateSettlement({
    members: group.members.map((member) => ({ id: member.id, name: member.name })),
    expenses: group.expenses.map((expense) => ({
      id: expense.id,
      amountCents: expense.amount_cents,
      paidByMemberId: expense.paid_by_member_id,
      participants: expense.participants.map((participant) => ({
        memberId: participant.member_id,
        shareAmountCents: participant.share_amount_cents,
      })),
    })),
  });
  const pendingAmountCents = settlement.memberBalances
    .filter((balance) => balance.netCents > 0)
    .reduce((sum, balance) => sum + balance.netCents, 0);
  const topReceiver = [...settlement.memberBalances].sort((a, b) => b.netCents - a.netCents)[0] ?? null;
  const topPayer = [...settlement.memberBalances].sort((a, b) => a.netCents - b.netCents)[0] ?? null;
  const generatedDate = new Date().toISOString().slice(0, 10);
  const posterData = createSettlementPosterData({
    groupName: group.name,
    scenarioLabel: scenario.label,
    currency: group.currency,
    generatedDate,
    totalAmountCents: settlement.totalAmountCents,
    averageAmountCents: settlement.averageAmountCents,
    memberBalances: settlement.memberBalances,
    transfers: settlement.transfers,
  });

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex items-center justify-between gap-3">
        <Link href={"/groups/" + group.id} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          返回账本
        </Link>
        <Badge variant="outline" className="h-7 rounded-full bg-white/65 px-3">自动结算</Badge>
      </div>

      {isDemo ? (
        <div className="rounded-3xl border border-cyan-200/70 bg-cyan-50/80 px-4 py-3 text-sm text-cyan-900">
          当前是演示账本。连接 Supabase 后，这里会根据真实支出自动计算结算路径。
        </div>
      ) : null}

      {error ? <div className="rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Supabase 查询提示：{error}</div> : null}

      <section className={cn("overflow-hidden rounded-[2.2rem] bg-gradient-to-br p-5 text-white shadow-[0_28px_90px_rgba(79,70,229,0.22)] md:p-7", theme.surface)}>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <Badge className="w-fit bg-white/20 text-white ring-1 ring-white/30">{scenario.label} · 自动结算</Badge>
            <div>
              <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{group.name}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">
                Faira 会把每个人的垫付和应承担金额抵消，只保留最少、最清楚的还款动作。
              </p>
            </div>
          </div>
          <div className="rounded-[1.6rem] bg-white/15 p-4 ring-1 ring-white/20 backdrop-blur md:min-w-72">
            <p className="text-sm text-white/70">待流转金额</p>
            <p className="mt-2 text-4xl font-semibold">{formatCentsForPreview(pendingAmountCents, group.currency)}</p>
            <p className="mt-2 text-sm text-white/70">{settlement.transfers.length > 0 ? settlement.transfers.length + " 笔转账即可结清" : "当前无需转账"}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard icon={<ReceiptText className="h-5 w-5" />} label="总消费" value={formatCentsForPreview(settlement.totalAmountCents, group.currency)} />
        <MetricCard icon={<WalletCards className="h-5 w-5" />} label="人均消费" value={formatCentsForPreview(settlement.averageAmountCents, group.currency)} />
        <MetricCard icon={<CircleDollarSign className="h-5 w-5" />} label="主要收款" value={topReceiver && topReceiver.netCents > 0 ? topReceiver.name : "暂无"} />
        <MetricCard icon={<Scale className="h-5 w-5" />} label="主要付款" value={topPayer && topPayer.netCents < 0 ? topPayer.name : "暂无"} />
      </section>

      <section className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        <Card className="rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardHeader>
            <CardTitle>成员净余额</CardTitle>
            <CardDescription>净余额 = 已垫付 - 应承担。正数代表应收，负数代表应付。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {settlement.memberBalances.map((balance) => (
              <div key={balance.memberId} className="rounded-3xl border border-slate-200/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{balance.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      垫付 {formatCentsForPreview(balance.paidCents, group.currency)} · 应担 {formatCentsForPreview(balance.owedCents, group.currency)}
                    </p>
                  </div>
                  <BalanceBadge cents={balance.netCents} currency={group.currency} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardHeader>
            <CardTitle>最简还款路径</CardTitle>
            <CardDescription>按金额从大到小匹配付款方和收款方，尽量减少转账笔数。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {settlement.transfers.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
                <p className="mt-3 font-medium">已经结清</p>
                <p className="mt-1 text-sm text-muted-foreground">当前账本没有需要转账的金额。</p>
              </div>
            ) : null}

            {settlement.transfers.map((transfer, index) => (
              <div key={transfer.fromMemberId + transfer.toMemberId + index} className="rounded-3xl border border-slate-200/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {transfer.fromName} 付给 {transfer.toName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">第 {index + 1} 笔 · 结算建议</p>
                  </div>
                  <p className="shrink-0 text-lg font-semibold">{formatCentsForPreview(transfer.amountCents, group.currency)}</p>
                </div>
              </div>
            ))}

            <div className="rounded-3xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-950">
              <Sparkles className="mr-2 inline h-4 w-4" />
              你可以把这份结算结果生成 9:16 竖版海报，方便保存或分享到群聊。
            </div>
          </CardContent>
        </Card>
      </section>

      <SettlementPosterCard data={posterData} />

      <div className="flex flex-col gap-3 rounded-[2rem] border border-white/70 bg-white/65 p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">想继续记录费用？</p>
          <p className="mt-1 text-sm text-muted-foreground">新增支出后，Faira 会自动重新计算结算路径。</p>
        </div>
        <Link href={"/groups/" + group.id + "/expenses/new"} className={cn(buttonVariants({ variant: "default" }), "rounded-full")}>
          添加支出
          <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}

function MetricCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card className="rounded-3xl border-white/70 bg-white/72 shadow-sm backdrop-blur">
      <CardContent className="flex items-center gap-3 py-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">{icon}</div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="truncate text-lg font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function BalanceBadge({ cents, currency }: { cents: number; currency: string }) {
  if (cents > 0) {
    return <Badge className="rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-100">应收 {formatCentsForPreview(cents, currency)}</Badge>;
  }

  if (cents < 0) {
    return <Badge className="rounded-full bg-rose-100 text-rose-700 hover:bg-rose-100">应付 {formatCentsForPreview(Math.abs(cents), currency)}</Badge>;
  }

  return <Badge variant="outline" className="rounded-full bg-white/70">已平</Badge>;
}
