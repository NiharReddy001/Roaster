/**
 * Canonical source of truth for Roaster's scoring pillars, score bands,
 * per-item status labels, and quota/offer microcopy.
 *
 * Both the audit report (`/r/[slug]`) and marketing pages should import
 * scoring metadata from this module instead of redefining constants inline.
 */

export type PillarKey =
  | "5-second-clarity"
  | "value-specificity"
  | "cta-friction"
  | "trust-signals";

export type PillarName =
  | "5-Second Clarity"
  | "Value Specificity"
  | "CTA Friction"
  | "Trust Signals";

export type PillarAccent = "sun" | "ember" | "mint" | "sky";

/**
 * Whether explicit numeric pillar weights are used to compute `overallScore`.
 *
 * Verified against the codebase:
 * - `src/app/api/audit/route.ts` + `src/lib/ai/prompt.ts` + `src/lib/ai/schema.ts`:
 *   no pillar weights exist; the AI model returns a holistic 0–100 `overallScore`.
 * - `src/db/seed.ts`: all three preset fixtures match the exact unweighted
 *   arithmetic mean of their 4 pillars (Resend 78, Cal.com 68, PostHog 74).
 *
 * UI components MUST only display weight percentages when this flag is `true`.
 */
export const weightsUsedInOverallScore = false as const;

export interface PillarDefinition {
  /** Canonical key matching `auditResultSchema` (`src/lib/ai/schema.ts`). */
  key: PillarKey;
  /** URL/anchor slug for this pillar (matches `key`). */
  slug: PillarKey;
  /** Exact pillar display name returned by the scorer and rendered in reports. */
  name: PillarName;
  /** Compact display label for tight UI spaces. */
  shortName: string;
  /**
   * Weight convention: decimal in [0, 1] summing to 1 when `weightsUsedInOverallScore`
   * is `true`, or `null` when the scorer does not apply explicit pillar weights.
   */
  weight: number | null;
  /** One short plain-English sentence explaining what this pillar measures. */
  summary: string;
  /** Short question format for rubric cards on marketing pages. */
  homeQuestion: string;
  /** Raw bad copy pattern (no surrounding quotes so UI controls quoting). */
  exampleFlagged: string;
  /** Concrete rewrite example paired with `exampleFlagged`. */
  exampleFix: string;
  /** Existing Roaster theme accent token. */
  accent: PillarAccent;
}

/**
 * Ordered canonical pillar list for rubric display.
 * Report views may still sort a copy by lowest score first.
 */
export const PILLARS: readonly PillarDefinition[] = [
  {
    key: "5-second-clarity",
    slug: "5-second-clarity",
    name: "5-Second Clarity",
    shortName: "Clarity",
    weight: null,
    summary:
      "Shows what the product is and who it serves within five seconds.",
    homeQuestion:
      "Can a first-time visitor tell what you sell and who it is for before scrolling?",
    exampleFlagged: "Scheduling infrastructure for everyone.",
    exampleFix: "Open-source scheduling API for teams",
    accent: "sun",
  },
  {
    key: "value-specificity",
    slug: "value-specificity",
    name: "Value Specificity",
    shortName: "Specificity",
    weight: null,
    summary:
      "Replaces vague claims with concrete mechanisms, numbers, and workflows.",
    homeQuestion:
      "Do you back up your pitch with real specs, workflows, or numbers?",
    exampleFlagged: "The best way to reach humans instead of spam folders.",
    exampleFix: "3,000 free monthly emails via REST API",
    accent: "sky",
  },
  {
    key: "cta-friction",
    slug: "cta-friction",
    name: "CTA Friction",
    shortName: "CTA",
    weight: null,
    summary:
      "Names a concrete next step so visitors never click blindly.",
    homeQuestion:
      "Does your main button tell visitors exactly what happens after they click?",
    exampleFlagged: "Get Started",
    exampleFix: "Get free API key",
    accent: "ember",
  },
  {
    key: "trust-signals",
    slug: "trust-signals",
    name: "Trust Signals",
    shortName: "Trust",
    weight: null,
    summary:
      "Places recognizable proof, usage volume, or compliance near key claims.",
    homeQuestion:
      "Are logos, metrics, security posture, or pricing visible above the fold?",
    exampleFlagged: "None found above the fold",
    exampleFix: "Trusted by Raycast, Supabase, and Linear",
    accent: "mint",
  },
] as const;

export const PILLAR_BY_KEY: Readonly<Record<PillarKey, PillarDefinition>> = {
  "5-second-clarity": PILLARS[0]!,
  "value-specificity": PILLARS[1]!,
  "cta-friction": PILLARS[2]!,
  "trust-signals": PILLARS[3]!,
};

export type ScoreBandKey = "burnt" | "raw" | "medium" | "golden";
export type ScoreBandLabel = "BURNT" | "RAW" | "MEDIUM" | "GOLDEN";

export interface ScoreBandDefinition {
  key: ScoreBandKey;
  label: ScoreBandLabel;
  /** Inclusive lower score bound (0–100). */
  minScore: number;
  /** Inclusive upper score bound (0–100). */
  maxScore: number;
  /** Solid tag/badge background, text, and border classes using existing theme tokens. */
  badgeClassName: string;
  /** Score bar fill class using existing theme tokens. */
  barClassName: string;
  /** Full-width hero band background and text classes. */
  bandClassName: string;
  /** Outline stamp border class. */
  outlineBorderClassName: string;
  /** Small square legend/pill indicator fill class. */
  squareFillClassName: string;
  /** Numeral chip classes for score badges on light cards. */
  numeralChipClassName: string;
  /** Plain-English summary of what this overall score band means. */
  description: string;
}

/**
 * Canonical doneness score bands matching `src/app/globals.css`,
 * `src/db/schema.ts` (`roast_verdict` enum), `Footer.tsx`, and `ScoreBar.tsx`:
 * BURNT <50 (0–49), RAW 50–69, MEDIUM 70–84, GOLDEN 85+ (85–100).
 */
export const SCORE_BANDS: readonly ScoreBandDefinition[] = [
  {
    key: "burnt",
    label: "BURNT",
    minScore: 0,
    maxScore: 49,
    badgeClassName:
      "bg-heat-burnt-bg text-heat-burnt-fg border-heat-burnt-border",
    barClassName: "bg-heat-burnt-bg",
    bandClassName: "bg-heat-burnt-bg text-paper",
    outlineBorderClassName: "border-heat-burnt-fg",
    squareFillClassName: "bg-heat-burnt-bg",
    numeralChipClassName:
      "bg-heat-burnt-bg text-heat-burnt-fg border-heat-burnt-border",
    description:
      "Critical conversion gaps across clarity, proof, and call to action.",
  },
  {
    key: "raw",
    label: "RAW",
    minScore: 50,
    maxScore: 69,
    badgeClassName: "bg-heat-raw-bg text-heat-raw-fg border-heat-raw-border",
    barClassName: "bg-heat-raw-bg",
    bandClassName: "bg-heat-raw-bg text-heat-raw-fg",
    outlineBorderClassName: "border-heat-raw-border",
    squareFillClassName: "bg-heat-raw-bg",
    numeralChipClassName:
      "bg-heat-raw-bg text-heat-raw-fg border-heat-raw-border",
    description:
      "Key fundamentals need work before visitors grasp the offer and next step.",
  },
  {
    key: "medium",
    label: "MEDIUM",
    minScore: 70,
    maxScore: 84,
    badgeClassName:
      "bg-heat-medium-bg text-heat-medium-fg border-heat-medium-border",
    barClassName: "bg-heat-medium-bg",
    bandClassName: "bg-heat-medium-bg text-heat-medium-fg",
    outlineBorderClassName: "border-heat-medium-border",
    squareFillClassName: "bg-heat-medium-bg",
    numeralChipClassName:
      "bg-heat-medium-bg text-heat-medium-fg border-heat-medium-border",
    description:
      "Solid foundation with targeted copy bottlenecks worth sharpening.",
  },
  {
    key: "golden",
    label: "GOLDEN",
    minScore: 85,
    maxScore: 100,
    badgeClassName:
      "bg-heat-golden-bg text-heat-golden-fg border-heat-golden-border",
    barClassName: "bg-heat-golden-bg",
    bandClassName: "bg-heat-golden-bg text-heat-golden-fg",
    outlineBorderClassName: "border-heat-golden-border",
    squareFillClassName: "bg-heat-golden-bg",
    numeralChipClassName:
      "bg-heat-golden-bg text-heat-golden-fg border-heat-golden-border",
    description:
      "Clear, specific, credible, and action-driven above the fold.",
  },
] as const;

/**
 * Single canonical lookup for mapping a numeric score (0–100) to its band.
 * Non-finite values default to 0 (`BURNT`); values outside [0, 100] are clamped
 * and rounded to the nearest integer.
 */
export function getScoreBand(score: number): ScoreBandDefinition {
  const safeScore = Number.isFinite(score) ? score : 0;
  const clamped = Math.max(0, Math.min(100, Math.round(safeScore)));

  for (const band of SCORE_BANDS) {
    if (clamped >= band.minScore && clamped <= band.maxScore) {
      return band;
    }
  }

  return SCORE_BANDS[0]!;
}

/**
 * Per-item pillar status labels rendered inside report breakdown cards.
 * Kept strictly separate from `SCORE_BANDS` (these are item-level quote and
 * recommendation tags, NOT overall score grades).
 *
 * Current report cards (`PillarsSection.tsx`) and AI prompt switch from
 * FLAGGED/FIX to STRONG/UPGRADE at `PILLAR_STATUS_STRONG_THRESHOLD` (80).
 */
export const PILLAR_STATUS_STRONG_THRESHOLD = 80 as const;

export const STATUS_LABELS = {
  flagged: "FLAGGED",
  strong: "STRONG",
  fix: "FIX",
  upgrade: "UPGRADE",
} as const;

export type StatusLabelKey = keyof typeof STATUS_LABELS;
export type StatusLabel = (typeof STATUS_LABELS)[StatusLabelKey];

/**
 * Shared quota and offer microcopy constants verified against backend limits:
 * - Guest demo limit: 1 (`src/app/api/audit/route.ts`, `guestUsage.auditsCount < 1`)
 * - Starter quota: 5 (`src/db/schema.ts` `users.maxAudits` default 5, signup route)
 */
export const FREE_DEMO_ROASTS_COUNT = 1 as const;
export const FREE_DEMO_LIMIT_COPY = "1 free live roast" as const;
export const NO_CARD_COPY = "No credit card" as const;
export const STARTER_ROASTS_COUNT = 5 as const;
export const STARTER_OFFER_SHORT = `Get ${STARTER_ROASTS_COUNT} free roasts` as const;
