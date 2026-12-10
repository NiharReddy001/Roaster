import { cn } from "@/lib/cn";
import { getBand, type BandKey } from "@/lib/roast";

interface BandBadgeProps {
  score: number;
  className?: string;
}

const BAND_CLASSES: Record<BandKey, { badge: string; dot: string }> = {
  critical: {
    badge: "bg-[#FEECEC] text-[#B42318] border-[#E5484D]/30",
    dot: "bg-[#E5484D]",
  },
  "needs-work": {
    badge: "bg-[#FEF6E7] text-[#92400E] border-[#F59E0B]/30",
    dot: "bg-[#F59E0B]",
  },
  strong: {
    badge: "bg-[#E6F9F1] text-[#0B6B46] border-[#15B77E]/30",
    dot: "bg-[#15B77E]",
  },
};

export function BandBadge({ score, className }: BandBadgeProps) {
  const band = getBand(score);
  const styles = BAND_CLASSES[band.key];

  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-medium",
        styles.badge,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", styles.dot)}
      />
      <span>{band.label}</span>
    </span>
  );
}
