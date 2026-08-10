import Link from "next/link";
import { ArrowRight, Database, Plus, Sparkles, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupEmptyState } from "@/features/groups/components/group-empty-state";
import { getScenarioMeta, getThemeMeta } from "@/features/groups/constants";
import { getGroups } from "@/features/groups/queries";
import { formatCentsForPreview } from "@/features/groups/money";
import { cn } from "@/lib/utils";

function formatDate(input: string) {
  return new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric" }).format(new Date(input));
}

export default async function GroupsPage() {
  const { groups, isDemo, error } = await getGroups();

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-4 rounded-[2rem] border border-white/70 bg-white/70 p-5 shadow-[0_24px_80px_rgba(79,70,229,0.10)] backdrop-blur md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary">
            Faira
          </Link>
          <div>
            <p className="text-sm font-medium text-primary">账本 Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-5xl">你的 AA 账本</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              为旅行、聚餐、合租和情侣消费创建独立账本。所有账本都会自动汇总成员、支出和最近活动。
            </p>
          </div>
        </div>
        <Link href="/groups/new" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-6")}>
          <Plus className="mr-2 h-4 w-4" />
          创建账本
        </Link>
      </header>

      {isDemo ? (
        <div className="flex items-start gap-3 rounded-3xl border border-cyan-200/70 bg-cyan-50/80 px-4 py-3 text-sm text-cyan-900">
          <Database className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            当前显示演示数据。配置 <code className="rounded bg-white/70 px-1">.env.local</code> 并在 Supabase 执行 <code className="rounded bg-white/70 px-1">supabase/schema.sql</code> 后即可创建真实账本。
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Supabase 查询提示：{error}</div>
      ) : null}

      {groups.length === 0 ? <GroupEmptyState /> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => {
          const scenario = getScenarioMeta(group.scenario_type);
          const theme = getThemeMeta(group.theme);

          return (
            <Link key={group.id} href={"/groups/" + group.id} className="group block">
              <Card className="h-full rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur transition-all group-hover:-translate-y-1 group-hover:shadow-[0_24px_90px_rgba(79,70,229,0.16)]">
                <CardHeader>
                  <div className={cn("mb-4 h-28 rounded-[1.5rem] bg-gradient-to-br p-4 text-white shadow-inner", theme.surface)}>
                    <div className="flex h-full flex-col justify-between">
                      <Badge className="w-fit bg-white/20 text-white ring-1 ring-white/30">{scenario.label}</Badge>
                      <div>
                        <p className="text-xs text-white/75">{formatDate(group.updated_at)} 更新</p>
                        <h2 className="mt-1 line-clamp-1 text-2xl font-semibold">{group.name}</h2>
                      </div>
                    </div>
                  </div>
                  <CardTitle className="flex items-center justify-between gap-3">
                    <span>{formatCentsForPreview(group.totalAmountCents, group.currency)}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </CardTitle>
                  <CardDescription>{group.expenseCount > 0 ? group.expenseCount + " 笔支出 · 最近：" + group.latestExpenseTitle : "还没有支出，点击进入开始记录"}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="flex -space-x-2">
                    {group.members.slice(0, 5).map((member) => (
                      <div
                        key={member.id}
                        className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white"
                        style={{ backgroundColor: member.avatar_color }}
                        title={member.name}
                      >
                        {member.name.slice(0, 1)}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    {group.members.length} 人
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </section>

      <Card className="rounded-[2rem] border-white/70 bg-white/60 backdrop-blur">
        <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium">使用提示：从一笔支出开始</p>
              <p className="text-sm text-muted-foreground">进入任意账本后，记录金额、付款人和参与人，Faira 会自动平分并结算。</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
