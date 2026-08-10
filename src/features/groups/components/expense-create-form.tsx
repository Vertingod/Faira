"use client";

import type { FormEvent } from "react";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Check, Loader2, ReceiptText, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EXPENSE_CATEGORY_OPTIONS, getThemeMeta } from "@/features/groups/constants";
import type { GroupDetail } from "@/features/groups/queries";
import { formatCentsForPreview } from "@/features/groups/money";
import { cn } from "@/lib/utils";
import { createExpenseAction } from "../actions";
import {
  buildEqualExpenseShares,
  normalizeCreateExpenseInput,
  parseAmountToCents,
  type CreateExpenseFormValues,
} from "../schemas";

function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return year + "-" + month + "-" + day;
}

export function ExpenseCreateForm({ group }: { group: GroupDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<CreateExpenseFormValues>({
    groupId: group.id,
    title: "",
    amount: "",
    category: "food",
    paidByMemberId: group.members[0]?.id ?? "",
    participantMemberIds: group.members.map((member) => member.id),
    date: todayInputValue(),
    note: "",
  });

  const theme = getThemeMeta(group.theme);

  const sharePreview = useMemo(() => {
    try {
      const amountCents = parseAmountToCents(values.amount);
      return buildEqualExpenseShares(amountCents, values.participantMemberIds);
    } catch {
      return [];
    }
  }, [values.amount, values.participantMemberIds]);

  function updateValue<Key extends keyof CreateExpenseFormValues>(key: Key, value: CreateExpenseFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function toggleParticipant(memberId: string) {
    setValues((current) => {
      const exists = current.participantMemberIds.includes(memberId);
      return {
        ...current,
        participantMemberIds: exists
          ? current.participantMemberIds.filter((id) => id !== memberId)
          : [...current.participantMemberIds, memberId],
      };
    });
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      normalizeCreateExpenseInput(values);
    } catch (validationError) {
      const message = validationError instanceof Error ? validationError.message : "请检查支出信息";
      setError(message);
      toast.error(message);
      return;
    }

    startTransition(async () => {
      const result = await createExpenseAction(values);

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("支出已添加");
      router.push("/groups/" + group.id);
      router.refresh();
    });
  }

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <Link href={"/groups/" + group.id} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          返回账本
        </Link>

        <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/70 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className={cn("h-36 bg-gradient-to-br p-5 text-white", theme.surface)}>
            <Badge className="bg-white/20 text-white ring-1 ring-white/30">快速记录</Badge>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight">添加支出</h1>
            <p className="mt-2 text-sm text-white/75">{group.name}</p>
          </div>
          <CardContent className="space-y-4 py-5">
            <div className="rounded-3xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-950">
              MVP 当前支持所有人平分或指定成员平分。金额会先转成整数分，避免小数精度问题。
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">分摊预览</p>
              {sharePreview.length > 0 ? (
                <div className="space-y-2">
                  {sharePreview.map((share) => {
                    const member = group.members.find((item) => item.id === share.memberId);
                    return (
                      <div key={share.memberId} className="flex items-center justify-between rounded-2xl bg-white/70 px-3 py-2 text-sm">
                        <span>{member?.name ?? "未知成员"}</span>
                        <span className="font-semibold">{formatCentsForPreview(share.shareAmountCents, group.currency)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-2xl bg-white/70 px-3 py-2 text-sm text-muted-foreground">输入金额并选择参与人后展示。</p>
              )}
            </div>
          </CardContent>
        </Card>
      </aside>

      <Card className="rounded-[2rem] border-white/70 bg-white/82 shadow-[0_28px_90px_rgba(15,23,42,0.10)] backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl">记录一笔共同支出</CardTitle>
          <CardDescription>先把餐饮、交通、住宿等真实费用记下来，Faira 会同步更新账本和结算结果。</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="amount">金额</label>
                <Input
                  id="amount"
                  inputMode="decimal"
                  value={values.amount}
                  onChange={(event) => updateValue("amount", event.target.value)}
                  placeholder="例如：386.50"
                  className="h-14 rounded-2xl bg-white/70 px-4 text-2xl font-semibold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="title">标题</label>
                <Input
                  id="title"
                  value={values.title}
                  onChange={(event) => updateValue("title", event.target.value)}
                  placeholder="例如：西湖边晚餐"
                  className="h-14 rounded-2xl bg-white/70 px-4 text-base"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">分类</label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {EXPENSE_CATEGORY_OPTIONS.map((category) => {
                  const active = values.category === category.value;
                  return (
                    <button
                      key={category.value}
                      type="button"
                      onClick={() => updateValue("category", category.value)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition-all active:scale-[0.99]",
                        active ? "border-indigo-300 bg-indigo-50 text-indigo-950 shadow-sm" : "border-slate-200 bg-white/65 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/60",
                      )}
                    >
                      <div className="font-semibold">{category.label}</div>
                      <div className="mt-1 text-xs leading-5 text-muted-foreground">{category.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">付款人</label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.members.map((member) => {
                  const active = values.paidByMemberId === member.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => updateValue("paidByMemberId", member.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border bg-white/65 p-3 text-left transition-all active:scale-[0.99]",
                        active ? "border-indigo-300 shadow-sm ring-2 ring-indigo-100" : "border-slate-200 hover:border-indigo-200",
                      )}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-semibold text-white" style={{ backgroundColor: member.avatar_color }}>
                        {member.name.slice(0, 1)}
                      </span>
                      <span className="font-medium">{member.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-sm font-medium">参与人</label>
                <Button type="button" variant="ghost" size="sm" onClick={() => updateValue("participantMemberIds", group.members.map((member) => member.id))} className="rounded-full">
                  选择所有人
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.members.map((member) => {
                  const active = values.participantMemberIds.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleParticipant(member.id)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all active:scale-[0.99]",
                        active ? "border-indigo-300 bg-indigo-50 text-indigo-950 shadow-sm" : "border-slate-200 bg-white/65 text-slate-700 hover:border-indigo-200",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-semibold text-white" style={{ backgroundColor: member.avatar_color }}>
                          {member.name.slice(0, 1)}
                        </span>
                        <span className="font-medium">{member.name}</span>
                      </span>
                      {active ? <Check className="h-4 w-4 text-indigo-600" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="date">日期</label>
                <Input
                  id="date"
                  type="date"
                  value={values.date}
                  onChange={(event) => updateValue("date", event.target.value)}
                  className="h-12 rounded-2xl bg-white/70 px-4"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="note">备注</label>
                <Textarea
                  id="note"
                  value={values.note ?? ""}
                  onChange={(event) => updateValue("note", event.target.value)}
                  placeholder="可选：比如谁没到、是否含服务费"
                  className="min-h-24 rounded-2xl bg-white/70 px-4 py-3"
                />
              </div>
            </div>

            {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

            <div className="flex flex-col gap-3 border-t border-slate-200/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">保存后会回到账本详情页，并刷新总消费与支出列表。</p>
              <Button type="submit" size="lg" disabled={isPending} className="h-12 rounded-full px-7">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ReceiptText className="mr-2 h-4 w-4" />}
                保存支出
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-start-2">
        <div className="rounded-3xl border border-violet-200/70 bg-violet-50/80 px-4 py-3 text-sm leading-6 text-violet-950">
          <Sparkles className="mr-2 inline h-4 w-4" />
          小票图片、OCR、自定义比例会放在后续版本；MVP 先保证记录和分摊足够顺滑。
        </div>
      </div>
    </motion.div>
  );
}
