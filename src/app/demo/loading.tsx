export default function DemoLoading() {
  return (
    <div className="overflow-x-clip" aria-busy="true">
      <section
        aria-label="Loading Live Roast"
        className="mx-auto max-w-3xl px-6 py-12"
      >
        <div className="overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]">
          {/* Flush Straight Top Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] bg-sun px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
            <span>LIVE ROAST</span>
            <span>1 FREE LIVE ROAST · NO ACCOUNT NEEDED</span>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="space-y-2.5">
              <div className="h-11 w-4/5 rounded-[4px] border-2 border-ink/20 bg-skeleton" />
              <div className="h-5 w-full rounded-[2px] border border-ink/15 bg-skeleton/80" />
              <div className="h-5 w-3/4 rounded-[2px] border border-ink/15 bg-skeleton/80" />
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="h-[52px] flex-1 rounded-control border-2 border-ink bg-skeleton/60" />
                <div className="h-[52px] w-full shrink-0 rounded-control border-2 border-ink bg-ember/80 sm:w-44" />
              </div>
              <div className="h-4 w-72 max-w-full rounded-[2px] bg-skeleton/70" />
            </div>
          </div>
        </div>

        {/* 3-Column Horizontal Proof Bar */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              code: "01 · LIVE SCRAPE",
              detail: "Reads your actual H1, CTAs, and copy.",
            },
            {
              code: "02 · 4-PILLAR SCORE",
              detail: "0–100 rubric across 4 conversion pillars.",
            },
            {
              code: "03 · READY REWRITES",
              detail: "Concrete before/after hero copy.",
            },
          ].map((item) => (
            <div
              key={item.code}
              className="rounded-card border-2 border-ink bg-paper px-4 py-3 shadow-none"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#111111]">
                {item.code}
              </p>
              <p className="mt-1 font-sans text-[14px] font-medium leading-[1.45] text-[#111111]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
