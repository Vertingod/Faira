"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, ImageDown, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildSettlementPosterFileName, downloadDataUrl, type SettlementPosterData } from "@/features/groups/poster";
import { formatCentsForPreview } from "@/features/groups/money";
import { cn } from "@/lib/utils";

export function SettlementPosterCard({ data, className }: { data: SettlementPosterData; className?: string }) {
  const posterRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleDownload() {
    if (!posterRef.current) {
      toast.error("海报还没有准备好");
      return;
    }

    setIsGenerating(true);

    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: "#0f172a",
      });
      downloadDataUrl(dataUrl, buildSettlementPosterFileName(data.groupName, data.generatedDate));
      toast.success("结算海报已生成");
    } catch (error) {
      console.error(error);
      toast.error("生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Card className={cn("rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur", className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>结算海报</CardTitle>
            <CardDescription>生成一张 9:16 竖版分享图，适合保存或发到群聊。</CardDescription>
          </div>
          <Badge variant="outline" className="rounded-full bg-white/70">可下载 PNG</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 lg:grid-cols-[minmax(0,390px)_1fr] lg:items-center">
        <div className="mx-auto w-full max-w-[390px]">
          <div
            ref={posterRef}
            data-testid="settlement-poster"
            className="relative aspect-[9/16] overflow-hidden rounded-[2rem] bg-slate-950 p-5 text-white shadow-[0_30px_90px_rgba(15,23,42,0.28)]"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(125,211,252,0.34),transparent_28%),radial-gradient(circle_at_85%_0%,rgba(168,85,247,0.35),transparent_30%),linear-gradient(145deg,#0f172a_0%,#312e81_48%,#0e7490_100%)]" />
            <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between gap-3">
                <Badge className="bg-white/18 text-white ring-1 ring-white/25">{data.scenarioLabel}</Badge>
                <div className="text-right text-[11px] leading-4 text-white/62">
                  <p>{data.generatedDate}</p>
                  <p>Faira</p>
                </div>
              </div>

              <div className="mt-7">
                <p className="text-sm text-white/68">结算完成</p>
                <h2 className="mt-2 line-clamp-2 text-4xl font-semibold tracking-tight">{data.groupName}</h2>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <PosterMetric label="总消费" value={formatCentsForPreview(data.totalAmountCents, data.currency)} />
                <PosterMetric label="人均" value={formatCentsForPreview(data.averageAmountCents, data.currency)} />
              </div>

              <div className="mt-5 rounded-[1.5rem] bg-white/12 p-4 ring-1 ring-white/16 backdrop-blur">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium">成员净余额</p>
                  {data.hiddenMemberCount > 0 ? <p className="text-[11px] text-white/55">+{data.hiddenMemberCount} 人</p> : null}
                </div>
                <div className="space-y-2">
                  {data.memberBalances.map((member) => (
                    <div key={member.memberId} className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate text-white/78">{member.name}</span>
                      <span className={cn("shrink-0 font-medium", member.netCents > 0 ? "text-emerald-200" : member.netCents < 0 ? "text-rose-200" : "text-white/65")}>
                        {member.netCents > 0 ? "+" : member.netCents < 0 ? "-" : ""}{formatCentsForPreview(Math.abs(member.netCents), data.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-[1.5rem] bg-white/90 p-4 text-slate-950 shadow-2xl">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <p className="text-sm font-semibold">最简还款路径</p>
                </div>
                {data.transfers.length > 0 ? (
                  <div className="space-y-2.5">
                    {data.transfers.map((transfer, index) => (
                      <div key={transfer.fromMemberId + transfer.toMemberId + index} className="flex items-center justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate text-slate-600">{transfer.fromName} → {transfer.toName}</span>
                        <span className="shrink-0 font-semibold">{formatCentsForPreview(transfer.amountCents, data.currency)}</span>
                      </div>
                    ))}
                    {data.hiddenTransferCount > 0 ? <p className="text-xs text-slate-400">另有 {data.hiddenTransferCount} 笔转账建议</p> : null}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">当前无需转账，大家已经结清。</p>
                )}
              </div>

              <div className="mt-auto flex items-end justify-between pt-5 text-xs text-white/58">
                <p>旅行聚会，分得清。</p>
                <p className="font-semibold tracking-wide">FAIRA</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-950">
            海报内容来自当前结算结果。新增或修改支出后，重新进入结算页即可生成最新版本。
          </div>
          <Button type="button" onClick={handleDownload} disabled={isGenerating} className="h-11 w-full rounded-full">
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            {isGenerating ? "正在生成海报" : "下载结算海报"}
          </Button>
          <div className="flex items-start gap-3 rounded-3xl border border-slate-200/70 bg-white/60 p-4 text-sm text-muted-foreground">
            <ImageDown className="mt-0.5 h-4 w-4 shrink-0" />
            <p>如果浏览器阻止下载，可以长按预览图或再次点击下载按钮。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PosterMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.25rem] bg-white/14 p-3 ring-1 ring-white/14 backdrop-blur">
      <p className="text-[11px] text-white/58">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold">{value}</p>
    </div>
  );
}
