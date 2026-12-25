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
              <div className="flex items-end gap-2">
                <div className="h-[112px] w-[160px] rounded-[8px] border-2 border-ink/25 bg-ink/10 sm:h-[164px] sm:w-[228px] lg:h-[196px] lg:w-[268px]" />
                <div className="mb-1 h-7 w-14 rounded-[4px] border-2 border-ink/20 bg-ink/10" />
              </div>

              <div className="-mt-3 ml-2 flex h-[56px] items-center sm:-mt-5 sm:h-[62px] lg:ml-6">
                <div className="h-[46px] w-36 -rotate-[6deg] rounded-tag border-[3px] border-dashed border-ink/30 bg-card/60" />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-2.5">
                <div className="h-8 w-full rounded-[2px] border-2 border-ink/30 bg-skeleton" />
                <div className="h-8 w-4/5 rounded-[2px] border-2 border-ink/30 bg-skeleton" />
              </div>
              <div className="w-full overflow-hidden rounded-[4px] border-2 border-ink bg-ink p-4 text-paper shadow-[4px_4px_0_#111111] sm:p-5">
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
                <p className="mt-2.5 font-mono text-[11px] font-bold uppercase tracking-wide text-paper sm:text-xs">
                  01 SCRAPING LIVE COPY → 02 SCORING 4 PILLARS → 03 WRITING HERO REWRITES
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-[2px] border border-paper/30 bg-paper/15">
                  <div className="h-full w-2/3 animate-pulse rounded-[1px] bg-sun" />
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
