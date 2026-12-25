import {
  PILLARS,
  type PillarDefinition,
  weightsUsedInOverallScore,
} from "@/lib/scoring-metadata";

const SHOW_WEIGHTS: boolean = weightsUsedInOverallScore;

const PILLAR_TITLES: Readonly<Record<PillarDefinition["key"], string>> = {
  "5-second-clarity": "State what you sell fast",
  "value-specificity": "Show concrete mechanisms",
  "cta-friction": "Make the next click obvious",
  "trust-signals": "Back claims with proof",
};

function formatExampleQuote(value: string): string {
  if (/^none\b/i.test(value)) {
    return value;
  }
  return `\u201C${value}\u201D`;
}

function formatPillarBadge(index: number, pillar: PillarDefinition): string {
  const step = String(index + 1).padStart(2, "0");
  const base = `${step} · ${pillar.name.toUpperCase()}`;
  if (SHOW_WEIGHTS && pillar.weight !== null) {
    return `${base} (${Math.round(pillar.weight * 100)}%)`;
  }
  return base;
}

export function HomeRubricSection() {
  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="scroll-mt-24 mx-auto max-w-6xl border-t-2 border-ink px-6 py-6 md:py-14"
    >
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center rounded-tag border-2 border-ink bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
          THE RUBRIC
        </span>
        <h2
          id="methodology-heading"
          className="scroll-mt-24 font-display text-[clamp(30px,4.6vw,50px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink"
        >
          How we score your page.
        </h2>
        <p className="text-[16px] leading-[1.55] text-ink/90">
          Four conversion fundamentals. Concrete fixes — not vague advice.
          {SHOW_WEIGHTS ? " Pillar weights are shown on each badge." : null}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 items-stretch gap-3 md:mt-7 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {PILLARS.map((pillar, index) => (
          <article
            key={pillar.key}
            data-anim="rubric-card"
            className="flex h-full flex-col rounded-card border-2 border-ink bg-card p-3.5 shadow-none sm:p-5"
          >
            <span className="inline-flex w-fit items-center rounded-tag border border-ink bg-sun px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              {formatPillarBadge(index, pillar)}
            </span>

            <h3 className="mt-2 font-display text-[18px] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink sm:mt-2.5 sm:text-[19px]">
              {PILLAR_TITLES[pillar.key]}
            </h3>

            <p className="mt-1 text-[14px] leading-[1.45] text-ink/90 sm:mt-1.5">
              {pillar.summary}
            </p>

            <div className="mt-2.5 md:mt-auto md:pt-3">
              <div className="space-y-1 rounded-[4px] border border-ink/20 bg-paper px-3 py-1.5 font-mono text-[12px] leading-snug text-ink md:py-2">
                <p>
                  <span className="font-bold uppercase tracking-wider text-error">
                    <span aria-hidden="true">✕ </span>BAD:{" "}
                  </span>
                  <span>{formatExampleQuote(pillar.exampleFlagged)}</span>
                </p>
                <p>
                  <span className="font-bold uppercase tracking-wider text-ink">
                    <span aria-hidden="true">✓ </span>FIX:{" "}
                  </span>
                  <span>{formatExampleQuote(pillar.exampleFix)}</span>
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
