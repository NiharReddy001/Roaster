import { Stamp } from "@/components/ui/Stamp";

interface BandBadgeProps {
  score: number;
  className?: string;
}

export function BandBadge({ score, className }: BandBadgeProps) {
  return <Stamp score={score} size="sm" className={className} />;
}
