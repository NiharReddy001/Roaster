import { Card } from "@/components/ui/Card";
import { StaggerGroup, StaggerItem } from "@/components/ui/MotionPrimitives";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { ScoreOdometer } from "./ScoreOdometer";
import { cn } from "@/lib/cn";
import type { NormalizedPillar } from "@/lib/roast";
import { sanitizeDisplayText } from "@/lib/sanitizeDisplayText";
import {
  PILLAR_BY_KEY,
  resolvePillarKey,
  SCORING_CONFIG,
} from "@/lib/scoring";
import {
  getScoreBand,
  PILLAR_STATUS_STRONG_THRESHOLD,
  STATUS_LABELS,
} from "@/lib/scoring-metadata";

interface PillarsSectionProps {
  pillars: NormalizedPillar[];
}

export function PillarsSection({ pillars }: PillarsSectionProps) {
  const sortedPillars = [...pillars].sort((a, b) => a.score - b.score);

  return (
    <section
      id="pillars"
      aria-label="Conversion Breakdown"
      className="scroll-mt-[calc(var(--report-sticky-offset,130px)+28px)] space-y-6"
    >
      <div>
        <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
          Conversion breakdown
        </h2>
        <p className="mt-3 text-[18px] font-medium leading-[1.6] text-ink">
          See the exact lines we scored and why they helped or hurt.
        </p>
      </div>

      <StaggerGroup className="space-y-5">
        {sortedPillars.map((pillar) => {
          const resolvedKey = resolvePillarKey(pillar.key, pillar.name);
          const canonical = resolvedKey ? PILLAR_BY_KEY[resolvedKey] : null;
          const displayName = canonical?.name ?? pillar.name;
          const displayKey = canonical?.key ?? pillar.key;
          const weightPercent =
            SCORING_CONFIG.weightsUsedInOverallScore &&
            typeof canonical?.weight === "number"
              ? Math.round(canonical.weight * 100)
              : null;

          const isStrong = pillar.score >= PILLAR_STATUS_STRONG_THRESHOLD;
          const band = getScoreBand(pillar.score);
          const cleanQuote = sanitizeDisplayText(pillar.quote);
          const hasMissingPlaceholder =
            !cleanQuote || /none found/i.test(cleanQuote);
          const showQuoteBlock = !(isStrong && hasMissingPlaceholder);
          const diagnosis = pillar.explanation || pillar.roast || "";

          const tierAccentClass =
            band.key === "burnt"
              ? "border-l-heat-burnt-bg"
              : band.key === "raw"
                ? "border-l-heat-raw-bg"
                : band.key === "medium"
                  ? "border-l-heat-medium-bg"
                  : "border-l-heat-golden-bg";

          return (
            <StaggerItem key={displayKey}>
              <Card
                id={`pillar-${displayKey}`}
                surface="card"
                className={cn(
                  "scroll-mt-[calc(var(--report-sticky-offset,130px)+28px)] border-l-[6px] p-5 md:p-6",
                  tierAccentClass
                )}
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-[200px_1fr] md:items-start md:gap-7">
                  {/* Left Column: Pillar Name + Big Score + Bar + Metadata */}
                  <div className="flex flex-col justify-start gap-3 border-b-2 border-ink/15 pb-5 md:self-stretch md:border-r-2 md:border-b-0 md:pr-6 md:pb-0">
                    <div className="space-y-2">
                      <Stamp score={pillar.score} size="sm" />
                      <h3 className="font-display text-[22px] font-extrabold leading-[1.12] tracking-[-0.025em] text-ink">
                        {displayName}
                      </h3>
                    </div>

                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <ScoreOdometer
                          value={pillar.score}
                          durationMs={600}
                          startOnView
                          className="font-display text-[48px] font-extrabold leading-[0.9] tracking-[-0.04em] text-ink tabular-nums sm:text-[54px]"
                        />
                        <span className="font-mono text-[14px] font-bold tabular-nums text-ink">
                          /100
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <ScoreBar score={pillar.score} height={12} trackBg="paper" />
                      </div>
                      <p className="mt-2.5 font-mono text-[11px] font-bold leading-snug text-ink/70">
                        {weightPercent !== null
                          ? `Weight: ${weightPercent}% · ${isStrong ? "Passed checks" : "1 issue flagged"}`
                          : isStrong
                            ? "Passed checks"
                            : "1 issue flagged"}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Quote, Diagnosis (17-18px), Fix/Upgrade Block */}
                  <div className="flex min-w-0 flex-col justify-start gap-4">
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
                          {isStrong ? STATUS_LABELS.strong : STATUS_LABELS.flagged}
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
                      <div className="flex items-start gap-2.5 rounded-control border-[1.5px] border-ink bg-[#FEFCE8] px-4 py-3">
                        <Tag
                          tone={isStrong ? "mint" : "ink"}
                          className={cn(
                            "shrink-0",
                            !isStrong &&
                              "border-[#111111] bg-[#111111] text-[#FACC15]"
                          )}
                        >
                          {isStrong ? STATUS_LABELS.upgrade : STATUS_LABELS.fix}
                        </Tag>
                        <p className="pt-0.5 text-[16px] font-medium leading-relaxed text-ink [overflow-wrap:anywhere]">
                          {pillar.fix}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </Card>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
