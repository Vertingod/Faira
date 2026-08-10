"use client";

import { motion } from "motion/react";
import { ArrowUpRight, ReceiptText, Users2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const balances = [
  { name: "小王", amount: "+¥328.40", tone: "text-emerald-600" },
  { name: "小李", amount: "¥0.00", tone: "text-slate-500" },
  { name: "小张", amount: "-¥186.20", tone: "text-rose-600" },
];

const recent = [
  { title: "酒店", amount: "¥1,280.00", meta: "小王 · 4 人参与" },
  { title: "晚餐火锅", amount: "¥286.50", meta: "小李 · 5 人参与" },
  { title: "打车", amount: "¥62.00", meta: "小张 · 2 人参与" },
];

export function PhonePreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <Card className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-[2rem] border-border/70 bg-[linear-gradient(180deg,rgba(12,14,34,0.98),rgba(30,27,75,0.96))] text-white shadow-[0_32px_100px_-45px_rgba(79,70,229,0.75)]">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>Faira · 旅行账本</span>
            <Badge className="rounded-full bg-white/10 text-white hover:bg-white/10">结算中</Badge>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-3xl border border-white/10 bg-white/6 p-4 backdrop-blur">
              <p className="text-xs text-white/60">总消费</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">¥3,286.50</p>
              <p className="mt-1 text-xs text-emerald-300">+18% 较上次旅行</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/6 p-4 backdrop-blur">
              <p className="text-xs text-white/60">待结算</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">¥426.80</p>
              <p className="mt-1 text-xs text-cyan-300">最简 2 笔转账</p>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-white/10 bg-white/6 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-white/80">成员余额</span>
              <Users2 className="h-4 w-4 text-white/50" />
            </div>
            <div className="mt-4 space-y-3">
              {balances.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-2xl bg-black/10 px-3 py-2">
                  <span className="text-sm text-white/85">{item.name}</span>
                  <span className={`text-sm font-medium ${item.tone}`}>{item.amount}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-white/10 bg-white/6 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/55">最近一笔</p>
                <p className="mt-1 text-sm font-medium">酒店分摊</p>
              </div>
              <ReceiptText className="h-4 w-4 text-white/50" />
            </div>
            <div className="mt-3 space-y-2 text-sm text-white/70">
              {recent.map((item) => (
                <div key={item.title} className="flex items-center justify-between">
                  <div>
                    <p className="text-white/90">{item.title}</p>
                    <p className="text-xs text-white/50">{item.meta}</p>
                  </div>
                  <p className="font-medium text-white">{item.amount}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-3xl border border-white/10 bg-white/6 p-4 backdrop-blur">
            <div>
              <p className="text-xs text-white/55">品牌感</p>
              <p className="mt-1 text-sm font-medium">清爽、轻盈、体面</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white">
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
