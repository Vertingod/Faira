"use client";

import type { FormEvent } from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { GROUP_THEME_OPTIONS, SCENARIO_OPTIONS } from "../constants";
import { createGroupAction } from "../actions";
import { normalizeCreateGroupInput, type CreateGroupFormValues } from "../schemas";

const initialValues: CreateGroupFormValues = {
  name: "",
  scenarioType: "travel",
  currency: "CNY",
  theme: "aurora",
  note: "",
  members: [{ name: "" }, { name: "" }],
};

export function GroupCreateForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<CreateGroupFormValues>(initialValues);
  const [error, setError] = useState<string | null>(null);

  function updateValue<Key extends keyof CreateGroupFormValues>(key: Key, value: CreateGroupFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function updateMember(index: number, name: string) {
    setValues((current) => ({
      ...current,
      members: current.members.map((member, memberIndex) => (memberIndex === index ? { name } : member)),
    }));
    setError(null);
  }

  function addMember() {
    setValues((current) => ({ ...current, members: [...current.members, { name: "" }] }));
  }

  function removeMember(index: number) {
    setValues((current) => ({
      ...current,
      members: current.members.filter((_, memberIndex) => memberIndex !== index),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      normalizeCreateGroupInput(values);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "请检查账本信息";
      setError(message);
      toast.error(message);
      return;
    }

    startTransition(async () => {
      const result = await createGroupAction(values);

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("账本创建成功");
      router.push("/groups/" + result.groupId);
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr] lg:items-start"
    >
      <aside className="space-y-4 lg:sticky lg:top-6">
        <Link href="/groups" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          返回账本
        </Link>

        <Card className="rounded-3xl border-white/70 bg-white/70 shadow-[0_24px_70px_rgba(79,70,229,0.12)] backdrop-blur">
          <CardHeader>
            <CardTitle className="text-2xl">先把人和场景建好。</CardTitle>
            <CardDescription>
              先确定账本名称、使用场景、主题和成员；创建后即可继续记录共同支出。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-400 p-5 text-white shadow-2xl shadow-indigo-500/20">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <Sparkles className="h-4 w-4" />
                Faira 创建清单
              </div>
              <ul className="mt-5 space-y-3 text-sm text-white/90">
                <li>1. 至少添加 2 位成员</li>
                <li>2. MVP 币种固定为 CNY</li>
                <li>3. 创建后进入账本 Dashboard</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </aside>

      <Card className="rounded-[2rem] border-white/70 bg-white/82 shadow-[0_28px_90px_rgba(15,23,42,0.10)] backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl">创建账本</CardTitle>
          <CardDescription>适合旅行、聚餐、合租、情侣共同消费和团建 AA。</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="group-name">账本名称</label>
              <Input
                id="group-name"
                value={values.name}
                onChange={(event) => updateValue("name", event.target.value)}
                placeholder="例如：杭州三日游"
                className="h-12 rounded-2xl bg-white/70 px-4 text-base"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">场景类型</label>
              <div className="grid gap-3 sm:grid-cols-2">
                {SCENARIO_OPTIONS.map((scenario) => {
                  const active = values.scenarioType === scenario.value;
                  return (
                    <button
                      key={scenario.value}
                      type="button"
                      onClick={() => updateValue("scenarioType", scenario.value)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition-all active:scale-[0.99]",
                        active
                          ? "border-indigo-300 bg-indigo-50 text-indigo-900 shadow-sm"
                          : "border-slate-200 bg-white/65 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/60",
                      )}
                    >
                      <div className="font-semibold">{scenario.label}</div>
                      <div className="mt-1 text-xs leading-5 text-muted-foreground">{scenario.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">封面主题色</label>
              <div className="grid gap-3 sm:grid-cols-3">
                {GROUP_THEME_OPTIONS.map((theme) => {
                  const active = values.theme === theme.value;
                  return (
                    <button
                      key={theme.value}
                      type="button"
                      onClick={() => updateValue("theme", theme.value)}
                      className={cn(
                        "rounded-2xl border p-3 text-left transition-all active:scale-[0.99]",
                        active ? "border-indigo-300 bg-white shadow-sm" : "border-slate-200 bg-white/60 hover:border-indigo-200",
                      )}
                    >
                      <div className={cn("h-14 rounded-2xl bg-gradient-to-br", theme.accent)} />
                      <div className="mt-3 text-sm font-semibold">{theme.label}</div>
                      <div className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{theme.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="currency">币种</label>
                <Input id="currency" value={values.currency} readOnly className="h-12 rounded-2xl bg-slate-100/70 px-4" />
                <p className="text-xs text-muted-foreground">MVP 固定人民币两位小数，金额字段后续统一用整数分。</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="note">备注</label>
                <Textarea
                  id="note"
                  value={values.note ?? ""}
                  onChange={(event) => updateValue("note", event.target.value)}
                  placeholder="例如：周日晚上统一结算"
                  className="min-h-24 rounded-2xl bg-white/70 px-4 py-3"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium">成员列表</label>
                <Button type="button" variant="ghost" size="sm" onClick={addMember} className="rounded-full">
                  <Plus className="mr-1 h-4 w-4" />
                  添加成员
                </Button>
              </div>
              <div className="space-y-3">
                {values.members.map((member, index) => (
                  <div key={index} className="grid grid-cols-[1fr_auto] gap-2">
                    <Input
                      value={member.name}
                      onChange={(event) => updateMember(index, event.target.value)}
                      placeholder={index === 0 ? "例如：小王" : "成员姓名"}
                      className="h-12 rounded-2xl bg-white/70 px-4"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeMember(index)}
                      disabled={values.members.length <= 2}
                      className="h-12 w-12 rounded-2xl bg-white/70"
                      aria-label="删除成员"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

            <div className="flex flex-col gap-3 border-t border-slate-200/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">创建后会进入详情页，并可以马上添加第一笔支出。</p>
              <Button type="submit" size="lg" disabled={isPending} className="h-12 rounded-full px-7">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                创建账本
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
