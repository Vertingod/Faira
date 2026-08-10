import { Plane, UtensilsCrossed, House, HeartHandshake } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const scenarios = [
  {
    title: "旅行",
    desc: "机票、酒店、打车、门票，旅行结束一键结算。",
    icon: Plane,
  },
  {
    title: "聚餐",
    desc: "火锅、烧烤、KTV、露营，快速把账算明白。",
    icon: UtensilsCrossed,
  },
  {
    title: "合租",
    desc: "房租、水电、日用品，共同开支不再乱。",
    icon: House,
  },
  {
    title: "情侣",
    desc: "轻量记录共同消费，保留生活感，不太严肃。",
    icon: HeartHandshake,
  },
];

export function ScenarioCards() {
  return (
    <section id="scenarios" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {scenarios.map(({ title, desc, icon: Icon }) => (
        <Card key={title} className="border-border/70 bg-card/80 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-1">
          <CardContent className="p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-cyan-400/15 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{desc}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
