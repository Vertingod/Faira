"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card px-6 py-8 shadow-[0_24px_80px_-40px_rgba(79,70,229,0.4)] backdrop-blur md:px-10 md:py-12"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.12),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.12),transparent_28%)]" />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-6">
          <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-medium">
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            Faira · 旅行聚会，分得清。
          </Badge>
          <div className="space-y-4">
            <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.04em] text-foreground md:text-6xl">
              一次录入，
              <span className="bg-gradient-to-r from-primary via-violet-500 to-cyan-500 bg-clip-text text-transparent">
                自动算清
              </span>
              谁该还谁。
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
              面向旅行、聚餐、合租和情侣场景的高颜值 AA 账本。快速记录共同支出，自动计算净余额，并生成适合微信群和朋友圈分享的结算海报。
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/groups/new"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "rounded-full px-6 shadow-lg shadow-primary/20",
              )}
            >
              立即创建账本
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/groups"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-full border-border/70 bg-background/70 px-6 backdrop-blur",
              )}
            >
              进入账本列表
            </Link>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
          className="grid w-full max-w-md gap-3 sm:grid-cols-3 lg:max-w-[320px] lg:grid-cols-1"
        >
          {[
            ["总消费", "¥3,286.50"],
            ["待结算", "¥426.80"],
            ["成员数", "5 人"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-sm backdrop-blur">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}