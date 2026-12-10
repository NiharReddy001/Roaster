"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { getBand, type BandKey } from "@/lib/roast";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

const STROKE_COLORS: Record<BandKey, string> = {
  critical: "#E5484D",
  "needs-work": "#F59E0B",
  strong: "#15B77E",
};

export function ScoreRing({
  score,
  size = 120,
  strokeWidth = 8,
  className,
}: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const band = getBand(clamped);
  const radius = (size - strokeWidth) / 2;
  const prefersReduced = useReducedMotion();
  const [displayScore, setDisplayScore] = useState(prefersReduced ? clamped : 0);

  useEffect(() => {
    if (prefersReduced) {
      const id = requestAnimationFrame(() => setDisplayScore(clamped));
      return () => cancelAnimationFrame(id);
    }

    const controls = animate(0, clamped, {
      duration: 0.75,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => setDisplayScore(Math.round(latest)),
    });
    return () => controls.stop();
  }, [clamped, prefersReduced]);

  return (
    <div
      role="img"
      aria-label={`Overall score ${clamped} out of 100, ${band.label}`}
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E3E8EE"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={STROKE_COLORS[band.key]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped / 100 }}
          transition={{ duration: 0.75, ease: [0.23, 1, 0.32, 1] }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[30px] font-bold leading-none tracking-[-0.035em] text-[#0A2540] tabular-nums">
          {displayScore}
        </span>
        <span className="mt-1 font-mono text-[11px] text-[#697386]">/100</span>
      </div>
    </div>
  );
}
