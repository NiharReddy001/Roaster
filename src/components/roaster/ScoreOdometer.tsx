"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

interface ScoreOdometerProps {
  value: number;
  durationMs?: number;
  className?: string;
}

export function ScoreOdometer({
  value,
  durationMs = 550,
  className,
}: ScoreOdometerProps) {
  const target = Math.max(0, Math.min(100, Math.round(value)));
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || target === 0) {
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(() => {
      setDisplay(0);
      rafId = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return (
    <span data-anim="score-number" className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}
