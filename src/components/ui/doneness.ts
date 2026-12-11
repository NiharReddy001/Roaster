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
      solidClass:
        "bg-heat-burnt-bg text-heat-burnt-fg border-heat-burnt-border",
      bandClass: "bg-heat-burnt-bg text-paper",
      outlineBorderClass: "border-heat-burnt-fg",
      barFillClass: "bg-heat-burnt-bg",
      squareFillClass: "bg-heat-burnt-bg",
      numeralChipClass:
        "bg-heat-burnt-bg text-heat-burnt-fg border-heat-burnt-border",
    };
  }

  if (clamped < 70) {
    return {
      key: "raw",
      label: "RAW",
      solidClass: "bg-heat-raw-bg text-heat-raw-fg border-heat-raw-border",
      bandClass: "bg-heat-raw-bg text-heat-raw-fg",
      outlineBorderClass: "border-heat-raw-border",
      barFillClass: "bg-heat-raw-bg",
      squareFillClass: "bg-heat-raw-bg",
      numeralChipClass:
        "bg-heat-raw-bg text-heat-raw-fg border-heat-raw-border",
    };
  }

  if (clamped < 85) {
    return {
      key: "medium",
      label: "MEDIUM",
      solidClass:
        "bg-heat-medium-bg text-heat-medium-fg border-heat-medium-border",
      bandClass: "bg-heat-medium-bg text-heat-medium-fg",
      outlineBorderClass: "border-heat-medium-border",
      barFillClass: "bg-heat-medium-bg",
      squareFillClass: "bg-heat-medium-bg",
      numeralChipClass:
        "bg-heat-medium-bg text-heat-medium-fg border-heat-medium-border",
    };
  }

  return {
    key: "golden",
    label: "GOLDEN",
    solidClass:
      "bg-heat-golden-bg text-heat-golden-fg border-heat-golden-border",
    bandClass: "bg-heat-golden-bg text-heat-golden-fg",
    outlineBorderClass: "border-heat-golden-border",
    barFillClass: "bg-heat-golden-bg",
    squareFillClass: "bg-heat-golden-bg",
    numeralChipClass:
      "bg-heat-golden-bg text-heat-golden-fg border-heat-golden-border",
  };
}
