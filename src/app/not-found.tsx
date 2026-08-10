import Link from "next/link";
import { Compass, Home, Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-3xl items-center px-4 py-10 sm:px-6">
      <Card className="w-full overflow-hidden rounded-[2.4rem] border-white/70 bg-white/78 shadow-[0_28px_100px_rgba(79,70,229,0.16)] backdrop-blur">
        <CardContent className="p-6 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-indigo-50 text-indigo-600">
            <Compass className="h-8 w-8" />
          </div>
          <p className="mt-6 text-sm font-medium text-primary">页面没有找到</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">这本账本可能已经不存在</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            链接可能输入有误，或对应账本尚未创建。你可以回到账本列表，或者重新创建一个新的 AA 账本。
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/groups" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5")}>
              <Home className="mr-2 h-4 w-4" />
              回到账本列表
            </Link>
            <Link href="/groups/new" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full bg-white/70 px-5")}>
              <Plus className="mr-2 h-4 w-4" />
              创建新账本
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
