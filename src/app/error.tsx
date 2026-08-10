"use client";

import Link from "next/link";
import { AlertTriangle, RotateCw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-3xl items-center px-4 py-10 sm:px-6">
      <Card className="w-full overflow-hidden rounded-[2.4rem] border-white/70 bg-white/78 shadow-[0_28px_100px_rgba(239,68,68,0.12)] backdrop-blur">
        <CardContent className="p-6 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-rose-50 text-rose-600">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <p className="mt-6 text-sm font-medium text-rose-600">加载遇到问题</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">账本暂时没有加载成功</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            可能是网络或 Supabase 配置暂时不可用。你可以重试，或先回到账本列表继续查看其他内容。
          </p>
          {error.digest ? <p className="mt-4 text-xs text-muted-foreground">错误编号：{error.digest}</p> : null}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button type="button" size="lg" onClick={retry} className="h-11 rounded-full px-5">
              <RotateCw className="mr-2 h-4 w-4" />
              重新加载
            </Button>
            <Link href="/groups" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full bg-white/70 px-5")}>
              回到账本列表
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
