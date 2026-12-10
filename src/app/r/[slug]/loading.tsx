import { Navbar } from "@/components/roaster/Navbar";
import { Card } from "@/components/ui/Card";

export default function ReportLoading() {
  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="report" />

      <main className="relative z-10 flex-1">
        {/* Score Hero Skeleton Band */}
        <section className="border-b-2 border-ink bg-paper py-12 lg:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="h-7 w-48 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="h-32 w-64 rounded-card border-2 border-dashed border-ink/30 bg-skeleton sm:h-44 sm:w-80" />
              <div className="flex-1 space-y-4">
                <div className="h-10 w-full rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-10 w-4/5 rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-24 w-full rounded-card border-2 border-dashed border-ink/30 bg-skeleton" />
              </div>
            </div>
          </div>
        </section>

        {/* 4 Pillar Summary Tiles Skeleton */}
        <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((tile) => (
              <Card key={tile} surface="card" className="space-y-4 p-5">
                <div className="h-5 w-32 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-10 w-20 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-3 w-full rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
              </Card>
            ))}
          </div>

          <div className="mt-12 space-y-6">
            {[0, 1, 2].map((row) => (
              <Card key={row} surface="card" className="space-y-4 p-6 sm:p-8">
                <div className="h-8 w-56 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-20 w-full rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-5 w-5/6 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
