import {
  getScoreBand,
  type ScoreBandKey,
  type ScoreBandLabel,
} from "@/lib/scoring-metadata";

export type DonenessKey = ScoreBandKey;

export interface DonenessSpec {
  key: DonenessKey;
  label: ScoreBandLabel;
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
  const band = getScoreBand(score);

  return {
    key: band.key,
    label: band.label,
    solidClass: band.badgeClassName,
    bandClass: band.bandClassName,
    outlineBorderClass: band.outlineBorderClassName,
    barFillClass: band.barClassName,
    squareFillClass: band.squareFillClassName,
    numeralChipClass: band.numeralChipClassName,
  };
}
