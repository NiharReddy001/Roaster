import { PILLARS, type PillarKey } from "@/lib/scoring-metadata";

export type { PillarKey };

export type BandKey = "critical" | "needs-work" | "strong";

export interface ScoreBand {
  key: BandKey;
  label: "Critical" | "Needs work" | "Strong";
  colorToken: BandKey;
}

/**
 * @deprecated Legacy 3-band scale (<60 / 60–79 / >=80) kept only for
 * unmigrated `ScoreRing` and `ReportCountUp` components. Use `getScoreBand`
 * from `@/lib/scoring-metadata` for all UI band labels.
 */
export function getBand(score: number): ScoreBand {
  if (score < 60) {
    return { key: "critical", label: "Critical", colorToken: "critical" };
  }
  if (score < 80) {
    return { key: "needs-work", label: "Needs work", colorToken: "needs-work" };
  }
  return { key: "strong", label: "Strong", colorToken: "strong" };
}

export interface NormalizedPillar {
  key: PillarKey;
  name: string;
  score: number;
  quote: string;
  quoteKind: "strong" | "flagged";
  roast: string | null;
  explanation: string;
  fix: string | null;
}

export interface NormalizedRewrite {
  angle: "Outcome-Focused" | "Developer-Direct" | "Pain-Point Driven";
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string | null;
  whyItConvertsBetter: string;
}

export interface NormalizedAuditView {
  overallScore: number;
  verdict: string;
  priorityPillarKey: PillarKey;
  pillars: NormalizedPillar[];
  rewrites: NormalizedRewrite[];
}

const NAME_TO_KEY: Record<string, PillarKey> = Object.fromEntries(
  PILLARS.map((pillar) => [pillar.name, pillar.key])
) as Record<string, PillarKey>;

interface RawPillarInput {
  key?: PillarKey;
  name?: string;
  score?: number;
  quote?: string;
  offendingQuote?: string;
  quoteKind?: "strong" | "flagged";
  roast?: string;
  explanation?: string;
  diagnosis?: string;
  fix?: string;
}

interface RawAuditInput {
  overallScore?: number;
  verdict?: string;
  executiveVerdict?: string;
  priorityPillarKey?: PillarKey;
  pillars?: RawPillarInput[];
  rewrites?: NormalizedRewrite[];
}

/**
 * Normalizes both extended Section 11 reports and legacy stored reports
 * into a single safe structure for the report view.
 */
export function normalizeAuditForView(rawInput: unknown): NormalizedAuditView {
  const raw = (rawInput ?? {}) as RawAuditInput;
  const rawPillars = Array.isArray(raw.pillars) ? raw.pillars : [];

  const pillars: NormalizedPillar[] = rawPillars.map((pillar) => {
    const score = typeof pillar.score === "number" ? pillar.score : 0;
    const name = pillar.name ?? "Conversion Pillar";
    const key = pillar.key ?? NAME_TO_KEY[name] ?? "5-second-clarity";
    const quote = (pillar.quote ?? pillar.offendingQuote ?? "").trim();
    const quoteKind =
      pillar.quoteKind ?? (score >= 80 ? "strong" : "flagged");
    const explanation = (pillar.explanation ?? pillar.diagnosis ?? "").trim();
    const roast = pillar.roast?.trim() || null;
    const fix = pillar.fix?.trim() || null;

    return {
      key,
      name,
      score,
      quote,
      quoteKind,
      roast,
      explanation,
      fix,
    };
  });

  const sortedByScore = [...pillars].sort((a, b) => a.score - b.score);
  const lowestKey = sortedByScore[0]?.key ?? "5-second-clarity";

  return {
    overallScore: typeof raw.overallScore === "number" ? raw.overallScore : 0,
    verdict: (raw.verdict ?? raw.executiveVerdict ?? "").trim(),
    priorityPillarKey: raw.priorityPillarKey ?? lowestKey,
    pillars,
    rewrites: Array.isArray(raw.rewrites) ? raw.rewrites : [],
  };
}
