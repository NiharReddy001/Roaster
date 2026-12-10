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

  return (
    <div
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
        style={{ width: `${clamped}%` }}
        className={cn(
          "h-full border-r-2 border-ink transition-[width] duration-150 motion-reduce:transition-none",
          clamped === 100 && "border-r-0",
          clamped === 0 && "border-r-0",
          doneness.barFillClass
        )}
      />
    </div>
  );
}
