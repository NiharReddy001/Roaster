import { Navbar } from "@/components/roaster/Navbar";
import { Card } from "@/components/ui/Card";

export default function ReportLoading() {
  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="report" />

      <main className="relative z-10 flex-1">
        {/* Sun-Yellow Score Hero Skeleton Band */}
        <section
          aria-label="Loading audit report"
          className="relative overflow-hidden border-b-2 border-ink bg-sun py-8 lg:py-9"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="h-11 w-44 rounded-tag border-2 border-ink bg-card shadow-button" />
              <div className="h-8 w-32 rounded-tag border-2 border-ink bg-card" />
            </div>

            <div className="mt-6 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                {/* Empty ink-outlined tile where the score goes */}
                <div className="h-32 w-52 rounded-card border-2 border-ink bg-card shadow-card sm:h-40 sm:w-64" />
                <div className="h-10 w-28 rounded-tag border-2 border-ink bg-card shadow-button" />
              </div>

              <div className="space-y-5 lg:col-span-7">
                <div className="space-y-2.5">
                  <div className="h-8 w-full rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                  <div className="h-8 w-4/5 rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                </div>
                <div className="h-24 w-full rounded-card border-2 border-ink bg-ink p-5 shadow-card" />
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            data-anim="scan-line"
            className="pointer-events-none absolute inset-x-0 top-[44%] h-1 w-full bg-ember"
          />
        </section>

        {/* 4 Pillar Summary Tiles + Breakdown Placeholder Rows */}
        <section className="mx-auto max-w-[1200px] space-y-12 px-4 pt-8 pb-12 sm:px-6 lg:pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((tile) => (
              <div
                key={tile}
                className="space-y-4 rounded-card border-2 border-dashed border-ink/30 bg-skeleton p-5"
              >
                <div className="h-5 w-32 rounded-tag border-2 border-dashed border-ink/30 bg-paper" />
                <div className="h-10 w-20 rounded-tag border-2 border-dashed border-ink/30 bg-paper" />
                <div className="h-3 w-full rounded-tag border-2 border-dashed border-ink/30 bg-paper" />
              </div>
            ))}
          </div>

          <div className="space-y-6">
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
