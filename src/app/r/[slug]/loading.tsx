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

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <div className="flex items-end gap-3">
                <div className="h-[112px] w-[160px] rounded-[8px] border-2 border-ink/25 bg-ink/10 sm:h-[164px] sm:w-[228px] lg:h-[196px] lg:w-[268px]" />
                <div className="mb-1 h-7 w-14 rounded-[4px] border-2 border-ink/20 bg-ink/10" />
              </div>

              <div className="mt-3 flex h-[48px] items-center sm:h-[52px]">
                <div className="h-11 w-36 rounded-tag border-2 border-ink/25 bg-ink/10" />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-2.5">
                <div className="h-8 w-full rounded-[2px] border-2 border-ink/30 bg-skeleton" />
                <div className="h-8 w-4/5 rounded-[2px] border-2 border-ink/30 bg-skeleton" />
              </div>
              <div className="w-full overflow-hidden rounded-card border-2 border-ink bg-ink p-4 text-paper shadow-[4px_4px_0_#111111] sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-ember"
                    />
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sun sm:text-xs">
                      LIVE AUDIT PIPELINE
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-paper/75">
                    IN PROGRESS
                  </span>
                </div>
                <div className="mt-3.5 grid grid-cols-3 gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-paper sm:text-xs">
                  <span className="truncate">01 SCRAPE</span>
                  <span className="truncate text-center">02 SCORE</span>
                  <span className="truncate text-right">03 REWRITE</span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[4px] border border-paper/25 bg-paper/15 p-0.5">
                  <div className="h-full w-2/3 animate-pulse rounded-[2px] bg-sun" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillar Summary Tiles + Breakdown Placeholder Rows */}
      <section className="mx-auto max-w-[1200px] space-y-12 px-4 pt-8 pb-12 sm:px-6 lg:pb-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((tile) => (
            <div
              key={tile}
              className="flex h-full flex-col justify-between gap-4 rounded-card border-2 border-black bg-white p-5"
            >
              <div className="flex min-h-[3.25rem] items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="h-5 w-28 rounded-[2px] bg-ink/10" />
                  <div className="h-4 w-20 rounded-[2px] bg-ink/10" />
                </div>
                <div className="h-6 w-16 shrink-0 rounded-tag bg-ink/10" />
              </div>
              <div className="space-y-2.5">
                <div className="h-10 w-20 rounded-[2px] bg-ink/10" />
                <div className="h-3.5 w-full rounded-tag border-2 border-ink/15 bg-paper" />
              </div>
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
