import { Card } from "@/components/ui/Card";

export default function ReportLoading() {
  return (
    <div>
      {/* Sun-Yellow Score Hero Skeleton Band */}
      <section
        aria-label="Loading audit report"
        className="relative overflow-hidden border-b-2 border-ink bg-sun py-8 lg:py-9"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="h-11 w-44 rounded-[2px] border-2 border-ink bg-card shadow-[3px_3px_0_#111111]" />
            <div className="flex items-center gap-2.5">
              <div className="h-11 w-36 rounded-[4px] border-2 border-ink bg-card shadow-[3px_3px_0_#111111]" />
              <div className="h-11 w-44 rounded-[4px] border-2 border-ink bg-ember shadow-[3px_3px_0_#111111]" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="h-32 w-52 rounded-[4px] border-2 border-ink bg-card shadow-[4px_4px_0_#111111] sm:h-40 sm:w-64" />
              <div className="h-10 w-28 rounded-[2px] border-2 border-ink bg-card shadow-[3px_3px_0_#111111]" />
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-2.5">
                <div className="h-8 w-full rounded-[2px] border-2 border-ink/30 bg-skeleton" />
                <div className="h-8 w-4/5 rounded-[2px] border-2 border-ink/30 bg-skeleton" />
              </div>
              <div className="h-24 w-full rounded-[4px] border-2 border-ink bg-ink p-5 shadow-[4px_4px_0_#111111]" />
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
              className="space-y-4 rounded-[4px] border-2 border-ink/30 bg-skeleton p-5"
            >
              <div className="h-5 w-32 rounded-[2px] border-2 border-ink/30 bg-paper" />
              <div className="h-10 w-20 rounded-[2px] border-2 border-ink/30 bg-paper" />
              <div className="h-3 w-full rounded-[2px] border-2 border-ink/30 bg-paper" />
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {[0, 1, 2].map((row) => (
            <Card key={row} surface="card" className="space-y-4 p-6 sm:p-8">
              <div className="h-8 w-56 rounded-[2px] border-2 border-ink/30 bg-skeleton" />
              <div className="h-20 w-full rounded-[2px] border-2 border-ink/30 bg-skeleton" />
              <div className="h-5 w-5/6 rounded-[2px] border-2 border-ink/30 bg-skeleton" />
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
