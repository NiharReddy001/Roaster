import { z } from "zod";

export const pillarKeySchema = z.enum([
  "5-second-clarity",
  "value-specificity",
  "cta-friction",
  "trust-signals",
]);

export const pillarAuditSchema = z.object({
  key: pillarKeySchema.describe(
    "Canonical slug key for the pillar: '5-second-clarity', 'value-specificity', 'cta-friction', or 'trust-signals'."
  ),
  name: z
    .enum([
      "5-Second Clarity",
      "Value Specificity",
      "CTA Friction",
      "Trust Signals",
    ])
    .describe("Human-readable name of the conversion pillar."),
  score: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      "Integer score 0-100 matching band thresholds: <60 Critical, 60-79 Needs work, >=80 Strong."
    ),
  quote: z
    .string()
    .describe(
      'Exact verbatim phrase copied from the scraped page. For scores >= 80, cite the exact working copy that earned the score (never "None found above the fold"); for scores < 80, quote the friction line or "None found above the fold" if absent.'
    ),
  quoteKind: z
    .enum(["strong", "flagged"])
    .describe("'strong' when score >= 80; 'flagged' when score < 80."),
  roast: z
    .string()
    .describe(
      "One concise, dry executive observation about the copy (maximum 14 words)."
    ),
  explanation: z
    .string()
    .describe(
      "Concrete 1-to-2 sentence explanation of why this pillar converts or leaks signups."
    ),
  fix: z
    .string()
    .describe("One concrete, actionable fix the user can apply immediately."),
});

export const heroRewriteSchema = z.object({
  angle: z
    .enum(["Outcome-Focused", "Developer-Direct", "Pain-Point Driven"])
    .describe("Strategic copywriting angle used for this hero rewrite."),
  headline: z
    .string()
    .describe(
      "Crisp, publish-ready rewritten hero headline (under 12 words) grounded solely in scraped facts, with zero bracketed [...] placeholders."
    ),
  subheadline: z
    .string()
    .describe(
      "Publish-ready supporting subheadline grounded strictly in scraped facts; never invent fake metrics or output bracketed [...] placeholders."
    ),
  primaryCta: z
    .string()
    .describe(
      "Action-specific primary CTA label avoiding generic copy like 'Get Started' or 'Learn More'."
    ),
  secondaryCta: z
    .string()
    .nullable()
    .describe(
      "Optional low-friction secondary CTA label, or null if omitted."
    ),
  whyItConvertsBetter: z
    .string()
    .describe(
      "Concise explanation of why this rewrite beats the current hero copy."
    ),
});

export const auditResultSchema = z.object({
  overallScore: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      "Holistic score 0-100 consistent with band thresholds (<60 Critical, 60-79 Needs work, >=80 Strong)."
    ),
  verdict: z
    .string()
    .describe(
      "Authoritative 1-to-2 sentence executive verdict summarizing conversion clarity and the highest-leverage bottleneck."
    ),
  priorityPillarKey: pillarKeySchema.describe(
    "Key of the lowest-scoring pillar to fix first."
  ),
  pillars: z
    .array(pillarAuditSchema)
    .length(4)
    .describe(
      "Exactly 4 pillar audits covering 5-second-clarity, value-specificity, cta-friction, and trust-signals."
    ),
  rewrites: z
    .array(heroRewriteSchema)
    .length(3)
    .describe(
      "Exactly 3 hero-section rewrites covering Outcome-Focused, Developer-Direct, and Pain-Point Driven angles."
    ),
});

export type PillarKey = z.infer<typeof pillarKeySchema>;
export type PillarAudit = z.infer<typeof pillarAuditSchema>;
export type HeroRewrite = z.infer<typeof heroRewriteSchema>;
export type AuditResult = z.infer<typeof auditResultSchema>;
