"use client";

import { NumberTicker } from "@/components/ui/number-ticker";
import { cn } from "@/lib/cn";
import { getBand, type BandKey } from "@/lib/roast";

interface ReportCountUpProps {
  score: number;
  size?: "total" | "pillar";
  delayMs?: number;
}

const BAND_TEXT_CLASSES: Record<BandKey, string> = {
  critical: "text-[#B42318]",
  "needs-work": "text-[#92400E]",
  strong: "text-[#0B6B46]",
};

export function ReportCountUp({
  score,
  size = "total",
  delayMs = 0,
}: ReportCountUpProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const band = getBand(clamped);

  return (
    <div
      aria-label={`Score ${clamped} out of 100, ${band.label}`}
      className="flex items-baseline gap-1.5 tabular-nums"
    >
      <NumberTicker
        value={clamped}
        delay={delayMs / 1000}
        className={cn(
          "font-bold",
          BAND_TEXT_CLASSES[band.key],
          size === "total"
            ? "text-[44px] leading-none tracking-[-0.04em]"
            : "text-[24px] leading-none tracking-[-0.02em]"
        )}
      />
      <span
        className={cn(
          "font-mono text-[#697386]",
          size === "total" ? "text-[16px]" : "text-[13px]"
        )}
      >
        /100
      </span>
    </div>
  );
}
