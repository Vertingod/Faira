import { ArrowRight, BadgeCent, CheckCheck, ImagePlay, Smartphone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    title: "快速记支出",
    desc: "金额、付款人、参与人、分类，几秒就能录完。",
    icon: BadgeCent,
  },
  {
    title: "自动算清",
    desc: "总付款、应承担、净余额、最简路径全部自动生成。",
    icon: CheckCheck,
  },
  {
    title: "漂亮海报",
    desc: "生成 9:16 结算图，适合微信和朋友圈分享。",
    icon: ImagePlay,
  },
  {
    title: "移动端优先",
    desc: "像一个真正的消费级 App，而不是后台面板。",
    icon: Smartphone,
  },
];

export function FeatureGrid() {
  return (
    <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="border-border/70 bg-card/80 shadow-sm backdrop-blur">
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          {features.map(({ title, desc, icon: Icon }) => (
            <div key={title} className="rounded-3xl border border-border/70 bg-background/70 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{desc}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-primary via-violet-600 to-cyan-500 text-primary-foreground shadow-lg shadow-primary/20">
        <CardContent className="flex h-full flex-col justify-between p-6">
          <div className="space-y-3">
            <p className="text-sm font-medium/6 text-white/70">核心卖点</p>
            <h3 className="max-w-xs text-2xl font-semibold tracking-tight">把共同消费，从“谁先垫”变成“谁该还”</h3>
            <p className="text-sm leading-6 text-white/80">
              账本不是 Excel。Faira 用更轻盈的方式完成记录、结算和分享，让每次一起花钱都更体面。
            </p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm font-medium">
            体验完整闭环
            <ArrowRight className="h-4 w-4" />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
