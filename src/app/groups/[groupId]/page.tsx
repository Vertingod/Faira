import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Camera, Plus, ReceiptText, Scale, Sparkles, Users, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getExpenseCategoryMeta, getScenarioMeta, getThemeMeta } from "@/features/groups/constants";
import { formatCentsForPreview } from "@/features/groups/money";
import { getGroupDetail } from "@/features/groups/queries";
import { cn } from "@/lib/utils";

function formatDate(input: string) {
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "short", day: "numeric" }).format(new Date(input));
}

export default async function GroupDetailPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const { group, isDemo, error } = await getGroupDetail(groupId);

  if (!group) {
    notFound();
  }

  const scenario = getScenarioMeta(group.scenario_type);
  const theme = getThemeMeta(group.theme);
  const latestExpense = group.expenses[0] ?? null;
  const biggestExpense = [...group.expenses].sort((a, b) => b.amount_cents - a.amount_cents)[0] ?? null;
  const payerTotals = group.members.map((member) => ({
    member,
    paidCents: group.expenses
      .filter((expense) => expense.paid_by_member_id === member.id)
      .reduce((sum, expense) => sum + expense.amount_cents, 0),
  }));
  const topPayer = [...payerTotals].sort((a, b) => b.paidCents - a.paidCents)[0] ?? null;

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex items-center justify-between gap-3">
        <Link href="/groups" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          返回账本
        </Link>
        <Badge variant="outline" className="h-7 rounded-full bg-white/65 px-3">实时账本</Badge>
      </div>

      {isDemo ? (
        <div className="rounded-3xl border border-cyan-200/70 bg-cyan-50/80 px-4 py-3 text-sm text-cyan-900">
          当前是演示账本。配置 Supabase 后，创建的真实账本会显示在这里。
        </div>
      ) : null}

      {error ? <div className="rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Supabase 查询提示：{error}</div> : null}

      <section className={cn("overflow-hidden rounded-[2.2rem] bg-gradient-to-br p-5 text-white shadow-[0_28px_90px_rgba(79,70,229,0.22)] md:p-7", theme.surface)}>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <Badge className="w-fit bg-white/20 text-white ring-1 ring-white/30">{scenario.label}</Badge>
            <div>
              <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{group.name}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">{group.note ?? scenario.description}</p>
            </div>
          </div>
          <div className="rounded-[1.6rem] bg-white/15 p-4 ring-1 ring-white/20 backdrop-blur md:min-w-64">
            <p className="text-sm text-white/70">总消费</p>
            <p className="mt-2 text-4xl font-semibold">{formatCentsForPreview(group.totalAmountCents, group.currency)}</p>
            <p className="mt-2 text-sm text-white/70">人均 {formatCentsForPreview(group.averageAmountCents, group.currency)}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard icon={<Users className="h-5 w-5" />} label="成员数量" value={group.members.length + " 人"} />
        <MetricCard icon={<ReceiptText className="h-5 w-5" />} label="支出笔数" value={group.expenses.length + " 笔"} />
        <MetricCard icon={<WalletCards className="h-5 w-5" />} label="垫付最多" value={topPayer && topPayer.paidCents > 0 ? topPayer.member.name : "暂无"} />
        <MetricCard icon={<CalendarDays className="h-5 w-5" />} label="最近消费" value={latestExpense?.title ?? "暂无"} />
      </section>

      <section className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
        <Card className="rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardHeader>
            <CardTitle>成员余额预览</CardTitle>
            <CardDescription>按成员汇总垫付金额；点击去结算查看净余额和最简还款路径。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {payerTotals.map(({ member, paidCents }) => (
              <div key={member.id} className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200/70 bg-white/70 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-white"
                    style={{ backgroundColor: member.avatar_color }}
                  >
                    {member.name.slice(0, 1)}
                  </div>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-xs text-muted-foreground">已垫付 {formatCentsForPreview(paidCents, group.currency)}</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full bg-white/70">待结算</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>支出列表</CardTitle>
                <CardDescription>点击添加支出即可记录真实费用，当前支持所有人或指定成员平分。</CardDescription>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Link href={"/groups/" + group.id + "/settlement"} className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100")}>
                  <Scale className="mr-1 h-4 w-4" />
                  去结算
                </Link>
                <Link href={"/groups/" + group.id + "/expenses/new"} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full bg-white/70")}>
                  <Plus className="mr-1 h-4 w-4" />
                  添加支出
                </Link>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {group.expenses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
                <ReceiptText className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">还没有支出</p>
                <p className="mt-1 text-sm text-muted-foreground">点击添加支出，记录餐饮、交通、住宿等共同费用。</p>
              </div>
            ) : null}

            {group.expenses.map((expense) => {
              const payer = group.members.find((member) => member.id === expense.paid_by_member_id);
              return (
                <div key={expense.id} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="rounded-full">{getExpenseCategoryMeta(expense.category).label}</Badge>
                      <p className="truncate font-medium">{expense.title}</p>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{formatDate(expense.date)} · {payer?.name ?? "未知成员"} 垫付 · {expense.participants.length} 人参与</p>
                  </div>
                  <p className="shrink-0 text-lg font-semibold">{formatCentsForPreview(expense.amount_cents, group.currency)}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <NextStepCard icon={<Sparkles className="h-5 w-5" />} title="自动结算" description="查看成员净余额和最简还款路径。" />
        <NextStepCard icon={<Camera className="h-5 w-5" />} title="结算海报" description="生成 9:16 竖版分享图，适合保存或发到群聊。" />
        <NextStepCard
          icon={<ArrowRight className="h-5 w-5" />}
          title="最大支出"
          description={biggestExpense ? biggestExpense.title + " · " + formatCentsForPreview(biggestExpense.amount_cents, group.currency) : "还没有可分析的支出"}
        />
      </section>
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

function NextStepCard({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <Card className="rounded-3xl border-white/70 bg-white/65 backdrop-blur">
      <CardContent className="flex items-start gap-3 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">{icon}</div>
        <div>
          <p className="font-medium">{title}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
