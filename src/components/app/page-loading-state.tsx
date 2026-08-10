import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type PageLoadingStateProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  variant?: "dashboard" | "detail" | "settlement";
};

export function PageLoadingState({ eyebrow = "Faira", title, description, variant = "dashboard" }: PageLoadingStateProps) {
  const accent = variant === "settlement" ? "from-violet-500 to-indigo-500" : variant === "detail" ? "from-cyan-500 to-indigo-500" : "from-indigo-500 to-violet-500";

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <section className={cn("overflow-hidden rounded-[2.2rem] bg-gradient-to-br p-5 text-white shadow-[0_28px_90px_rgba(79,70,229,0.18)] md:p-7", accent)}>
        <div className="space-y-4">
          <div className="h-7 w-fit rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white/80 ring-1 ring-white/25">{eyebrow}</div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{title}</h1>
            {description ? <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">{description}</p> : null}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Card key={item} className="rounded-3xl border-white/70 bg-white/72 shadow-sm backdrop-blur">
            <CardContent className="flex items-center gap-3 py-4">
              <Skeleton className="h-11 w-11 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        {[0, 1].map((item) => (
          <Card key={item} className="rounded-[2rem] border-white/70 bg-white/75 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
            <CardHeader className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-52" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="rounded-3xl border border-slate-200/70 bg-white/65 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-1 items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-44" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
