import { Card } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import type { NormalizedPillar } from "@/lib/roast";
import { sanitizeDisplayText } from "@/lib/sanitizeDisplayText";

interface PillarsSectionProps {
  pillars: NormalizedPillar[];
}

export function PillarsSection({ pillars }: PillarsSectionProps) {
  const sortedPillars = [...pillars].sort((a, b) => a.score - b.score);

  return (
    <section
      id="pillars"
      aria-label="Conversion Breakdown"
      className="scroll-mt-24 space-y-6"
    >
      <div>
        <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
          Conversion breakdown
        </h2>
        <p className="mt-3 text-[18px] font-medium leading-[1.6] text-ink">
          Scored across four above-the-fold fundamentals, lowest score first.
        </p>
      </div>

      <div className="space-y-6">
        {sortedPillars.map((pillar, index) => {
          const isPriority = index === 0;
          const isStrong = pillar.score >= 80;
          const doneness = getDoneness(pillar.score);
          const cleanQuote = sanitizeDisplayText(pillar.quote);
          const hasMissingPlaceholder =
            !cleanQuote || /none found/i.test(cleanQuote);
          const showQuoteBlock = !(isStrong && hasMissingPlaceholder);
          const diagnosis = pillar.explanation || pillar.roast || "";

          const tierAccentClass =
            doneness.key === "burnt"
              ? "border-l-heat-burnt-bg"
              : doneness.key === "raw"
                ? "border-l-heat-raw-bg"
                : doneness.key === "medium"
                  ? "border-l-heat-medium-bg"
                  : "border-l-heat-golden-bg";

          return (
            <Card
              key={pillar.key}
              id={`pillar-${pillar.key}`}
              surface={isPriority ? "card" : "paper"}
              className={cn(
                "scroll-mt-24 border-l-[6px] p-6 sm:p-8",
                tierAccentClass,
                !isPriority && "bg-card/85"
              )}
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                {/* Left Column: Pillar Name + Big Score + Bar + Doneness */}
                <div className="flex flex-col justify-between gap-4 border-b-2 border-ink/20 pb-6 lg:col-span-4 lg:border-r-2 lg:border-b-0 lg:pr-8 lg:pb-0">
                  <div className="space-y-3">
                    <Stamp score={pillar.score} size="sm" />
                    <h3 className="font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[28px]">
                      {pillar.name}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span
                        data-anim="score-number"
                        className="font-display text-[56px] font-extrabold leading-[0.88] tracking-[-0.04em] text-ink tabular-nums sm:text-[68px]"
                      >
                        {pillar.score}
                      </span>
                      <span className="font-mono text-[16px] font-bold text-ink">
                        /100
                      </span>
                    </div>
                    <ScoreBar score={pillar.score} height={12} trackBg="paper" />
                  </div>
                </div>

                {/* Right Column: Quote, Diagnosis (18px), Fix/Upgrade Block */}
                <div className="flex min-w-0 flex-col justify-start gap-5 lg:col-span-8">
                  {showQuoteBlock ? (
                    <div
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-[2px] border border-[#111111]/20 border-l-[3px] bg-[#F3EDE0] px-3 py-2",
                        isStrong
                          ? "border-l-[#15803D]"
                          : "border-l-[#E84828]"
                      )}
                    >
                      <Tag tone={isStrong ? "mint" : "ember"}>
                        {isStrong ? "STRONG" : "FLAGGED"}
                      </Tag>

                      <p className="m-0 font-mono text-xs leading-relaxed text-[#111111] [overflow-wrap:anywhere]">
                        {hasMissingPlaceholder ? (
                          <span className="italic">
                            No clear copy detected above the fold
                          </span>
                        ) : (
                          <span>“{cleanQuote}”</span>
                        )}
                      </p>
                    </div>
                  ) : null}

                  {diagnosis ? (
                    <p className="text-[18px] leading-[1.6] text-ink [overflow-wrap:anywhere]">
                      {diagnosis}
                    </p>
                  ) : null}

                  {pillar.fix ? (
                    <div className="flex flex-col items-start gap-3 rounded-control border-2 border-ink bg-card p-4 sm:flex-row sm:items-start">
                      <Tag
                        tone={isStrong ? "mint" : "sun"}
                        className="shrink-0"
                      >
                        {isStrong ? "UPGRADE" : "FIX"}
                      </Tag>
                      <p className="text-[17px] font-medium leading-[1.6] text-ink [overflow-wrap:anywhere]">
                        {pillar.fix}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
