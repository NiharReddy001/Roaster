import { getDoneness, type DonenessSpec } from "@/components/ui/doneness";
import {
  PILLARS as CANONICAL_PILLARS,
  STARTER_OFFER_SHORT,
  STARTER_ROASTS_COUNT,
  weightsUsedInOverallScore,
  type PillarKey,
} from "@/lib/scoring-metadata";

export type { PillarKey };

export interface PillarDefinition {
  key: PillarKey;
  name: string;
  rubricDetail: string;
  /**
   * Percentage weight when weights are actively used to compute overallScore.
   * Currently null because the live scorer returns a holistic overallScore.
   */
  weight: number | null;
}

export const SCORING_CONFIG = {
  /**
   * Whether pillar weights are used to compute the audit's overallScore.
   * Set to true only when the live scorer and presets compute weighted averages.
   */
  weightsUsedInOverallScore,
} as const;

export const PILLARS: readonly PillarDefinition[] = CANONICAL_PILLARS.map(
  (pillar) => ({
    key: pillar.key,
    name: pillar.name,
    rubricDetail: pillar.homeQuestion,
    weight: pillar.weight,
  })
);

export const PILLAR_BY_KEY: Record<PillarKey, PillarDefinition> = {
  "5-second-clarity": PILLARS[0]!,
  "value-specificity": PILLARS[1]!,
  "cta-friction": PILLARS[2]!,
  "trust-signals": PILLARS[3]!,
};

/**
 * Legacy pillar key aliases and exact display names mapped to canonical PillarKey values.
 */
const PILLAR_KEY_ALIASES: Readonly<Record<string, PillarKey>> = {
  // Canonical keys
  "5-second-clarity": "5-second-clarity",
  "value-specificity": "value-specificity",
  "cta-friction": "cta-friction",
  "trust-signals": "trust-signals",
  // Known legacy keys
  "cta-hierarchy": "cta-friction",
  "clarity": "5-second-clarity",
  "value": "value-specificity",
  "cta": "cta-friction",
  "trust": "trust-signals",
  // Exact display names (lowercased)
  "5-second clarity": "5-second-clarity",
  "value specificity": "value-specificity",
  "cta friction": "cta-friction",
  "trust signals": "trust-signals",
};

/**
 * Resolves a canonical or legacy pillar key/name to a canonical PillarKey.
 * Returns null if the input cannot be mapped.
 */
export function resolvePillarKey(
  rawKey?: string | null,
  rawName?: string | null
): PillarKey | null {
  if (typeof rawKey === "string") {
    const normalized = rawKey.trim().toLowerCase();
    if (normalized && normalized in PILLAR_KEY_ALIASES) {
      return PILLAR_KEY_ALIASES[normalized];
    }
  }

  if (typeof rawName === "string") {
    const normalized = rawName.trim().toLowerCase();
    if (normalized && normalized in PILLAR_KEY_ALIASES) {
      return PILLAR_KEY_ALIASES[normalized];
    }
  }

  return null;
}

/**
 * Resolves a pillar key strictly, throwing loudly on unknown keys.
 */
export function requirePillarKey(
  rawKey?: string | null,
  rawName?: string | null
): PillarKey {
  const resolved = resolvePillarKey(rawKey, rawName);
  if (!resolved) {
    throw new Error(
      `Unmapped pillar key/name: key=${JSON.stringify(rawKey)} name=${JSON.stringify(rawName)}`
    );
  }
  return resolved;
}

export type ScoreBandSpec = DonenessSpec;

/**
 * Canonical score band mapping (reuses existing doneness thresholds and tokens):
 * - <50: BURNT
 * - 50–69: RAW
 * - 70–84: MEDIUM
 * - 85+: GOLDEN
 */
export function getScoreBand(score: number): ScoreBandSpec {
  return getDoneness(score);
}

export const STARTER_OFFER = {
  freeRoastsCount: STARTER_ROASTS_COUNT,
  ctaLabel: STARTER_OFFER_SHORT,
  heading: `Want ${STARTER_ROASTS_COUNT} more of these — saved to your account?`,
  subcopy:
    "Continue with Google for instant access, or sign up with email. Save your roasts, share them, and track rewrites.",
} as const;
