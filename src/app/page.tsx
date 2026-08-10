import { HeroSection } from "@/components/marketing/hero-section";
import { ScenarioCards } from "@/components/marketing/scenario-cards";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { PhonePreview } from "@/components/marketing/phone-preview";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-7xl flex-col gap-8 px-4 py-4 sm:px-6 lg:px-8 lg:py-8">
      <HeroSection />

      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary">适用场景</p>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              一张账本，覆盖旅行、聚餐、合租和情侣生活。
            </h2>
          </div>
          <ScenarioCards />
        </div>

        <div className="lg:sticky lg:top-8">
          <PhonePreview />
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">核心卖点</p>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">功能不多，但每一步都顺滑。</h2>
        </div>
        <FeatureGrid />
      </section>
    </main>
  );
}
