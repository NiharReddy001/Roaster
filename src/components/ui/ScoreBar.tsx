"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { getDoneness } from "./doneness";

interface ScoreBarProps {
  score: number;
  height?: 8 | 12 | 16;
  trackBg?: "card" | "paper";
  className?: string;
}

export function ScoreBar({
  score,
  height = 12,
  trackBg = "card",
  className,
}: ScoreBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const doneness = getDoneness(clamped);
  const barRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }

    const node = barRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={barRef}
      role="meter"
      data-anim="pillar-bar"
      aria-label={`Score ${clamped} out of 100, ${doneness.label}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        "w-full overflow-hidden rounded-tag border-2 border-ink",
        trackBg === "paper" ? "bg-paper" : "bg-card",
        height === 16 ? "h-4" : height === 12 ? "h-3" : "h-2.5",
        className
      )}
    >
      <div
        style={{
          width: `${clamped}%`,
          transformOrigin: "left center",
          transform: revealed ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 420ms ease-out",
        }}
        className={cn(
          "h-full border-r-2 border-ink motion-reduce:!transform-none motion-reduce:transition-none",
          clamped === 100 && "border-r-0",
          clamped === 0 && "border-r-0",
          doneness.barFillClass
        )}
      />
    </div>
  );
}
