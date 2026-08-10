import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function GroupEmptyState() {
  return (
    <Card className="rounded-[2rem] border-dashed border-indigo-200 bg-white/65 text-center shadow-sm backdrop-blur">
      <CardContent className="flex flex-col items-center gap-4 py-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600">
          <Plus className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">还没有真实账本</h2>
          <p className="mx-auto max-w-sm text-sm leading-6 text-muted-foreground">
            先创建一个旅行、聚餐或合租账本。Faira 会把成员和后续支出组织成一个漂亮的移动端 Dashboard。
          </p>
        </div>
        <Link href="/groups/new" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-6")}>创建第一个账本</Link>
      </CardContent>
    </Card>
  );
}
