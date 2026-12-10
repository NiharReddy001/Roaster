"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { getBand, type BandKey } from "@/lib/roast";

interface ScoreBarProps {
  score: number;
  height?: 4 | 6 | 8;
  delayMs?: number;
  className?: string;
}

const FILL_CLASSES: Record<BandKey, string> = {
  critical: "bg-[#E5484D]",
  "needs-work": "bg-[#F59E0B]",
  strong: "bg-[#15B77E]",
};

export function ScoreBar({
  score,
  height = 6,
  delayMs = 0,
  className,
}: ScoreBarProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const band = getBand(clamped);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const id = requestAnimationFrame(() => setScale(clamped / 100));
      return () => cancelAnimationFrame(id);
    }

    const timer = setTimeout(() => {
      setScale(clamped / 100);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [clamped, delayMs]);

  return (
    <div
      role="meter"
      aria-label={`Score ${clamped} out of 100, ${band.label}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        "w-full overflow-hidden rounded-full bg-[#F0F4F8]",
        height === 8 ? "h-2" : height === 6 ? "h-1.5" : "h-1",
        className
      )}
    >
      <div
        style={{ transform: `scaleX(${scale})` }}
        className={cn(
          "h-full w-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          FILL_CLASSES[band.key]
        )}
      />
    </div>
  );
}
