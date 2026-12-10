"use client";

import { motion } from "motion/react";
import { BandBadge } from "@/components/ui/BandBadge";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { cn } from "@/lib/cn";
import { getBand, type BandKey, type NormalizedPillar } from "@/lib/roast";

interface PillarsSectionProps {
  pillars: NormalizedPillar[];
}

const QUOTE_ACCENT: Record<
  BandKey,
  { border: string; labelColor: string }
> = {
  critical: {
    border: "border-l-[#E5484D]",
    labelColor: "text-[#B42318]",
  },
  "needs-work": {
    border: "border-l-[#F59E0B]",
    labelColor: "text-[#92400E]",
  },
  strong: {
    border: "border-l-[#15B77E]",
    labelColor: "text-[#0B6B46]",
  },
};

const CONTAINER_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const CARD_VARIANTS = {
  hidden: {
    opacity: 0,
    transform: "translateY(8px)",
  },
  visible: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: {
      duration: 0.24,
      ease: [0.23, 1, 0.32, 1] as const,
    },
  },
};

export function PillarsSection({ pillars }: PillarsSectionProps) {
  const sortedPillars = [...pillars].sort((a, b) => a.score - b.score);

  return (
    <section
      id="pillars"
      aria-label="Conversion Breakdown"
      className="scroll-mt-24 space-y-4"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#0A2540]">
          Conversion Breakdown
        </h2>
        <p className="text-[14px] text-[#697386]">
          Scored across four above-the-fold fundamentals
        </p>
      </div>

      <motion.div
        variants={CONTAINER_VARIANTS}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {sortedPillars.map((pillar, index) => {
          const band = getBand(pillar.score);
          const accent = QUOTE_ACCENT[band.key];
          const isStrong = pillar.score >= 80;
          const cleanQuote = pillar.quote.trim();
          const hasMissingPlaceholder =
            !cleanQuote || /none found/i.test(cleanQuote);
          const showQuoteBlock = !(isStrong && hasMissingPlaceholder);
          const diagnosis = pillar.explanation || pillar.roast || "";

          return (
            <motion.article
              key={pillar.key}
              id={`pillar-${pillar.key}`}
              variants={CARD_VARIANTS}
              className="stripe-surface scroll-mt-24 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-[#0A2540]">
                  {pillar.name}
                </h3>

                <div className="flex flex-wrap items-center gap-3">
                  <ScoreBar
                    score={pillar.score}
                    height={6}
                    delayMs={index * 60}
                    className="w-20 shrink-0"
                  />
                  <span className="font-mono text-[13px] font-medium tabular-nums text-[#0A2540]">
                    {pillar.score}/100
                  </span>
                  <BandBadge score={pillar.score} />
                </div>
              </div>

              {showQuoteBlock ? (
                <div
                  className={cn(
                    "mt-4 rounded-lg border-l-2 bg-[#F8FAFC] px-4 py-3",
                    accent.border
                  )}
                >
                  <p
                    className={cn(
                      "text-[11px] font-semibold uppercase tracking-[0.06em]",
                      accent.labelColor
                    )}
                  >
                    {isStrong ? "Strong copy" : "Flagged copy"}
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.55] text-[#0A2540] [overflow-wrap:anywhere]">
                    {hasMissingPlaceholder ? (
                      <span className="italic text-[#697386]">
                        No clear copy detected above the fold
                      </span>
                    ) : (
                      `“${cleanQuote}”`
                    )}
                  </p>
                </div>
              ) : null}

              {diagnosis ? (
                <p className="mt-4 text-[14.5px] leading-[1.65] text-[#425466] [overflow-wrap:anywhere]">
                  {diagnosis}
                </p>
              ) : null}

              {pillar.fix ? (
                <p className="mt-4 border-t border-[#F0F4F8] pt-3 text-[13.5px] leading-[1.55] text-[#425466] [overflow-wrap:anywhere]">
                  <span
                    className={cn(
                      "font-semibold",
                      isStrong ? "text-[#0B6B46]" : "text-[#0A2540]"
                    )}
                  >
                    {isStrong ? "Upgrade:" : "Fix:"}
                  </span>{" "}
                  {pillar.fix}
                </p>
              ) : null}
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}
