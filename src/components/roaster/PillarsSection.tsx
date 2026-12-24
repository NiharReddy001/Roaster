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

      <div className="space-y-5">
        {sortedPillars.map((pillar) => {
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
              surface="card"
              className={cn(
                "scroll-mt-24 border-l-[6px] p-5 md:p-6",
                tierAccentClass
              )}
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-7">
                {/* Left Column: Pillar Name + Big Score + Bar + Doneness */}
                <div className="flex flex-col justify-center gap-4 border-b-2 border-ink/15 pb-5 lg:col-span-4 lg:border-r-2 lg:border-b-0 lg:pr-6 lg:pb-0">
                  <div className="space-y-2.5">
                    <Stamp score={pillar.score} size="sm" />
                    <h3 className="font-display text-[24px] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[26px]">
                      {pillar.name}
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        data-anim="score-number"
                        className="font-display text-[52px] font-extrabold leading-[0.9] tracking-[-0.04em] text-ink tabular-nums sm:text-[62px]"
                      >
                        {pillar.score}
                      </span>
                      <span className="font-mono text-[15px] font-bold text-ink">
                        /100
                      </span>
                    </div>
                    <ScoreBar score={pillar.score} height={12} trackBg="paper" />
                  </div>
                </div>

                {/* Right Column: Quote, Diagnosis (17-18px), Fix/Upgrade Block */}
                <div className="flex min-w-0 flex-col justify-start gap-4 lg:col-span-8">
                  {showQuoteBlock ? (
                    <div
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-[6px] border border-l-4 px-4 py-3",
                        isStrong
                          ? "border-emerald-200 border-l-emerald-600 bg-[#ECFDF5]"
                          : "border-red-200 border-l-red-600 bg-[#FEF2F2]"
                      )}
                    >
                      <Tag tone={isStrong ? "mint" : "ember"}>
                        {isStrong ? "STRONG" : "FLAGGED"}
                      </Tag>

                      <p className="m-0 font-mono text-[13px] leading-relaxed text-[#111111] [overflow-wrap:anywhere]">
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
                    <p className="text-[17px] leading-relaxed text-ink [overflow-wrap:anywhere]">
                      {diagnosis}
                    </p>
                  ) : null}

                  {pillar.fix ? (
                    <div className="flex flex-col items-start gap-3 rounded-control border-[1.5px] border-ink bg-[#FEFCE8] px-4 py-3 sm:flex-row sm:items-start">
                      <Tag
                        tone={isStrong ? "mint" : "sun"}
                        className="shrink-0"
                      >
                        {isStrong ? "UPGRADE" : "FIX"}
                      </Tag>
                      <p className="text-[16px] font-medium leading-relaxed text-ink [overflow-wrap:anywhere]">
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
