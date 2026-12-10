export type DonenessKey = "burnt" | "raw" | "medium" | "golden";

export interface DonenessSpec {
  key: DonenessKey;
  label: "BURNT" | "RAW" | "MEDIUM" | "GOLDEN";
  /** Solid saturated tag/badge background + contrasting text */
  solidClass: string;
  /** Full-width hero band background + contrasting text */
  bandClass: string;
  /** Outline stamp border class */
  outlineBorderClass: string;
  /** ScoreBar flat fill class */
  barFillClass: string;
  /** Small square indicator fill class */
  squareFillClass: string;
  /** Text colour for large display score on light cards (with ink contrast) */
  numeralChipClass: string;
}

export function getDoneness(score: number): DonenessSpec {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  if (clamped < 50) {
    return {
      key: "burnt",
      label: "BURNT",
      solidClass: "bg-ink text-ember border-ink",
      bandClass: "bg-ink text-paper",
      outlineBorderClass: "border-ink",
      barFillClass: "bg-ink",
      squareFillClass: "bg-ink",
      numeralChipClass: "bg-ink text-ember border-ink",
    };
  }

  if (clamped < 70) {
    return {
      key: "raw",
      label: "RAW",
      solidClass: "bg-ember text-ink border-ink",
      bandClass: "bg-ember text-ink",
      outlineBorderClass: "border-ember",
      barFillClass: "bg-ember",
      squareFillClass: "bg-ember",
      numeralChipClass: "bg-ember text-ink border-ink",
    };
  }

  if (clamped < 85) {
    return {
      key: "medium",
      label: "MEDIUM",
      solidClass: "bg-sun text-ink border-ink",
      bandClass: "bg-sun text-ink",
      outlineBorderClass: "border-sun",
      barFillClass: "bg-sun",
      squareFillClass: "bg-sun",
      numeralChipClass: "bg-sun text-ink border-ink",
    };
  }

  return {
    key: "golden",
    label: "GOLDEN",
    solidClass: "bg-mint text-ink border-ink",
    bandClass: "bg-mint text-ink",
    outlineBorderClass: "border-mint",
    barFillClass: "bg-mint",
    squareFillClass: "bg-mint",
    numeralChipClass: "bg-mint text-ink border-ink",
  };
}
