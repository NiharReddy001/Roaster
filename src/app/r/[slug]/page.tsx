import { and, eq } from "drizzle-orm";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { CopyReportLinkButton } from "@/components/roaster/CopyReportLinkButton";
import { PillarsSection } from "@/components/roaster/PillarsSection";
import { ReportJumpBar } from "@/components/roaster/ReportJumpBar";
import { ReportSignupCta } from "@/components/roaster/ReportSignupCta";
import { RewritesSection } from "@/components/roaster/RewritesSection";
import { ScoreOdometer } from "@/components/roaster/ScoreOdometer";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { db } from "@/db";
import { audits } from "@/db/schema";
import { cn } from "@/lib/cn";
import { normalizeAuditForView } from "@/lib/roast";
import { sanitizeCtaList, sanitizeDisplayText } from "@/lib/sanitizeDisplayText";
import {
  PILLAR_BY_KEY,
  resolvePillarKey,
  SCORING_CONFIG,
} from "@/lib/scoring";
import { getScoreBand, PILLARS } from "@/lib/scoring-metadata";
import { getServerAccountUser } from "@/lib/serverAccount";
import ReportLoading from "./loading";

interface ReportPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    { slug: "resend-com-preset" },
    { slug: "cal-com-preset" },
    { slug: "posthog-com-preset" },
  ];
}

const getCompletedAuditBySlug = cache(async (slug: string) => {
  const [audit] = await db
    .select({
      slug: audits.slug,
      targetUrl: audits.targetUrl,
      normalizedUrl: audits.normalizedUrl,
      overallScore: audits.overallScore,
      scrapedData: audits.scrapedData,
      auditResult: audits.auditResult,
      isPreset: audits.isPreset,
      createdAt: audits.createdAt,
    })
    .from(audits)
    .where(and(eq(audits.slug, slug), eq(audits.status, "completed")))
    .limit(1);

  return audit ?? null;
});

function getDomainLabel(normalizedUrl: string): string {
  try {
    return new URL(normalizedUrl).hostname;
  } catch {
    return normalizedUrl;
  }
}

function formatReadableDate(dateValue: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateValue));
}

function splitVerdict(text: string): { lead: string; rest: string } {
  const trimmed = text.trim();
  const match = trimmed.match(/^(.+?[.!?])(?:\s+([\s\S]+))?$/);
  if (!match) {
    return { lead: trimmed, rest: "" };
  }
  return {
    lead: match[1]?.trim() ?? trimmed,
    rest: match[2]?.trim() ?? "",
  };
}

export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { slug } = await params;
  const audit = await getCompletedAuditBySlug(slug);

  if (!audit || !audit.auditResult) {
    return {
      title: "Report not found — Roaster",
      description: "The requested conversion audit report could not be found.",
    };
  }

  const normalized = normalizeAuditForView(audit.auditResult);
  const domain = getDomainLabel(audit.normalizedUrl);
  const score = audit.overallScore ?? normalized.overallScore;
  const title = `${domain} scored ${score}/100 — Roaster Audit`;
  const description = normalized.verdict;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function ReportContent({ params }: ReportPageProps) {
  const { slug } = await params;
  const [audit, initialUser] = await Promise.all([
    getCompletedAuditBySlug(slug),
    getServerAccountUser(),
  ]);

  if (!audit || !audit.auditResult) {
    notFound();
  }

  const report = normalizeAuditForView(audit.auditResult);
  const canonicalPillars = report.pillars.map((pillar) => {
    const resolvedKey = resolvePillarKey(pillar.key, pillar.name);
    if (!resolvedKey) {
      console.warn(
        `[report:${audit.slug}] Unmapped pillar key=${JSON.stringify(pillar.key)} name=${JSON.stringify(pillar.name)}`
      );
      return {
        ...pillar,
        weight: null as number | null,
      };
    }

    const meta = PILLAR_BY_KEY[resolvedKey];
    return {
      ...pillar,
      key: meta.key,
      name: meta.name,
      weight: meta.weight,
    };
  });

  const score = audit.overallScore ?? report.overallScore;
  const band = getScoreBand(score);
  const domain = getDomainLabel(audit.normalizedUrl);
  const scrapedData = audit.scrapedData;

  const sortedPillars = [...canonicalPillars].sort((a, b) => a.score - b.score);
  const priorityPillarKey = resolvePillarKey(report.priorityPillarKey);
  const priorityPillar =
    canonicalPillars.find((p) => p.key === priorityPillarKey) ??
    sortedPillars[0];

  const cleanCtas = scrapedData ? sanitizeCtaList(scrapedData.ctas) : [];
  const cleanNavLinks = scrapedData
    ? sanitizeCtaList(scrapedData.navLinks)
    : [];
  const ctasCount = cleanCtas.length;
  const navCount = cleanNavLinks.length;

  const isAuthenticated = Boolean(initialUser);
  const auditAnotherHref = isAuthenticated ? "/dashboard" : "/#roast";
  const { lead: verdictLead, rest: verdictRest } = splitVerdict(report.verdict);
  const useInkActionButton =
    band.key === "golden" || band.key === "raw" || band.key === "burnt";

  return (
    <div>
        <ReportJumpBar
          hasRewrites={report.rewrites.length > 0}
          hasExtractedData={Boolean(scrapedData)}
        />

        {/* Full-Width Score Hero Band Coloured by Score Band */}
        <section
          id="verdict"
          aria-label="Overall Score and Executive Verdict"
          className={cn(
            "scroll-mt-[calc(var(--report-sticky-offset,130px)+28px)] w-full border-b-2 border-ink py-8 lg:py-9",
            band.bandClassName
          )}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            {/* Meta Bar + Static Report Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={audit.normalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-tag border-2 border-ink bg-card px-3.5 py-1.5 font-mono text-[15px] font-bold text-ink shadow-none transition-colors duration-150 hover:bg-tint roast-focus-ring [overflow-wrap:anywhere]"
                >
                  <span className="truncate">{domain}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[2.5]"
                  />
                </a>

                {audit.isPreset ? <Tag tone="card">Sample</Tag> : null}

                <span
                  className={cn(
                    "rounded-tag border px-3 py-1 font-mono text-[13px] font-bold",
                    band.key === "burnt"
                      ? "border-paper/40 bg-ink/80 text-paper"
                      : "border-ink/40 bg-card/85 text-ink"
                  )}
                >
                  {audit.isPreset
                    ? "Verified Sample"
                    : formatReadableDate(audit.createdAt)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <CopyReportLinkButton
                  slug={audit.slug}
                  className="w-auto min-h-[44px]"
                />
                <Link
                  href={auditAnotherHref}
                  prefetch={true}
                  className={buttonStyles({
                    variant: useInkActionButton ? "ink" : "primary",
                    size: "md",
                    className: cn(
                      "min-h-[44px]",
                      useInkActionButton &&
                        "border-2 bg-[#111111] text-white shadow-[3px_3px_0_0_#15110e] hover:bg-[#1f1f1f]",
                      band.key === "burnt"
                        ? "border-paper/45"
                        : useInkActionButton && "border-[#111111]"
                    ),
                  })}
                >
                  <span>Audit another page</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                </Link>
              </div>
            </div>

            {/* Giant Score + Overlapping Tilted Stamp + Executive Verdict + Highest-Leverage Fix */}
            <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex items-baseline">
                    <ScoreOdometer
                      value={score}
                      className="font-display text-[clamp(124px,20vw,248px)] font-extrabold leading-[0.82] tracking-[-0.055em]"
                    />
                    <span className="ml-1.5 font-mono text-[22px] font-bold sm:text-[26px]">
                      /100
                    </span>
                  </div>
                </div>

                {/* Fixed-height reserved slot beneath score counter prevents layout jump */}
                <div className="-mt-3 ml-2 flex h-[56px] items-center sm:-mt-5 sm:h-[62px] lg:ml-6">
                  <Stamp
                    score={score}
                    variant="outline"
                    rotate="-6deg"
                    size="lg"
                    withAnimHook
                  />
                </div>
              </div>

              <div className="min-w-0 space-y-5 lg:col-span-7">
                <div>
                  <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl [overflow-wrap:anywhere]">
                    {verdictLead}
                  </h1>
                  {verdictRest ? (
                    <p className="mt-2.5 text-base font-medium leading-relaxed opacity-90 md:text-lg [overflow-wrap:anywhere]">
                      {verdictRest}
                    </p>
                  ) : null}
                </div>

                {priorityPillar ? (
                  <div
                    className={cn(
                      "rounded-card border-2 bg-ink p-5 text-sun sm:p-6 shadow-none",
                      band.key === "burnt"
                        ? "border-sun"
                        : "border-ink"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-sans text-[14px] font-extrabold uppercase tracking-[0.05em] text-sun">
                        Highest-leverage fix · {priorityPillar.name}
                      </p>
                      <span className="font-mono text-[15px] font-bold tabular-nums text-paper">
                        {priorityPillar.score}/100
                      </span>
                    </div>
                    <p className="mt-2.5 text-[18px] font-medium leading-[1.55] text-paper [overflow-wrap:anywhere]">
                      {priorityPillar.fix ?? priorityPillar.explanation}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Main Report Flow */}
        <div className="mx-auto max-w-[1200px] space-y-16 px-4 pt-8 pb-12 sm:px-6 lg:space-y-24 lg:pt-8 lg:pb-16">
          {/* Pillar Summary: Shown ONCE as 4 Tiles Directly Under the Hero */}
          <section aria-label="Pillar Summary">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sortedPillars.map((pillar) => {
                const weightPercent =
                  SCORING_CONFIG.weightsUsedInOverallScore &&
                  typeof pillar.weight === "number"
                    ? Math.round(pillar.weight * 100)
                    : null;

                return (
                  <a
                    key={pillar.key}
                    href={`#pillar-${pillar.key}`}
                    className="block rounded-card roast-focus-ring"
                  >
                    <Card
                      surface="paper"
                      interactive
                      className="flex h-full flex-col justify-between gap-4 bg-card/80 p-5 hover:bg-card"
                    >
                      <div className="flex min-h-[3.25rem] items-start justify-between gap-2">
                        <span className="font-display text-[20px] font-extrabold leading-[1.15] text-ink">
                          {pillar.name}
                        </span>
                        <Stamp score={pillar.score} size="sm" />
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span
                              data-anim="score-number"
                              className="font-display text-[40px] font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums"
                            >
                              {pillar.score}
                            </span>
                            <span className="font-mono text-[14px] font-bold text-ink">
                              /100
                            </span>
                          </div>
                          {weightPercent !== null ? (
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-ink/65">
                              WEIGHT {weightPercent}%
                            </span>
                          ) : null}
                        </div>
                        <ScoreBar score={pillar.score} height={12} trackBg="paper" />
                      </div>
                    </Card>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Hero Copy Rewrites: Segmented Tabs + Side-by-Side Before & After */}
          <RewritesSection
            rewrites={report.rewrites}
            domain={domain}
            currentH1={
              scrapedData?.h1 ? sanitizeDisplayText(scrapedData.h1) : null
            }
            currentSubcopy={
              scrapedData?.metaDescription
                ? sanitizeDisplayText(scrapedData.metaDescription)
                : null
            }
            detectedCtas={cleanCtas}
            whyItLeaks={
              priorityPillar?.explanation ||
              priorityPillar?.roast ||
              verdictRest ||
              verdictLead
            }
          />

          {/* Post-Roast Conversion Card (Anonymous Visitors Only) */}
          <ReportSignupCta isAuthenticated={isAuthenticated} />

          {/* Conversion Breakdown: One Pillar Per Full-Width Row */}
          <PillarsSection pillars={canonicalPillars} />

          {/* Extracted Page Data & Methodology Accordion */}
          {scrapedData ? (
            <section
              id="data"
              aria-label="Extracted Page Data and Methodology"
              className="scroll-mt-[calc(var(--report-sticky-offset,130px)+28px)] mb-6 lg:mb-10"
            >
              <details className="group overflow-hidden rounded-card border-2 border-ink bg-[#FAF5EB] text-ink shadow-[var(--shadow-tier-primary)]">
                <summary className="flex min-h-[64px] cursor-pointer list-none flex-wrap items-center justify-between gap-4 px-6 py-4 select-none transition-colors duration-150 ease-out hover:bg-tint/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-3">
                    <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                      <span className="h-3 w-3 rounded-[2px] border border-ink bg-ember" />
                      <span className="h-3 w-3 rounded-[2px] border border-ink bg-sun" />
                      <span className="h-3 w-3 rounded-[2px] border border-ink bg-mint" />
                    </div>
                    <span className="font-display text-[20px] font-extrabold text-ink sm:text-[22px]">
                      Inspect extracted data &amp; methodology
                    </span>
                  </div>

                  <span className="flex shrink-0 items-center gap-3 font-mono text-[13px] font-bold text-ink">
                    <span className="rounded-tag border border-ink bg-card px-2 py-0.5">
                      {ctasCount} CTAs · {navCount} nav links
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-5 w-5 transition-transform duration-150 ease-out group-open:rotate-180"
                    />
                  </span>
                </summary>

                <div className="space-y-8 border-t-2 border-ink bg-ink p-6 text-paper sm:p-8">
                  <div>
                    <p className="font-mono text-[14px] font-bold uppercase tracking-[0.06em] text-sun">
                      {"// EXTRACTED PAGE FIELDS"}
                    </p>
                    <dl className="mt-4 divide-y-2 divide-paper/20 border-y-2 border-paper/20 font-mono text-[14px]">
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">Final URL</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {scrapedData.finalUrl}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">Title</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {scrapedData.title
                            ? sanitizeDisplayText(scrapedData.title)
                            : "None"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">H1</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {scrapedData.h1
                            ? sanitizeDisplayText(scrapedData.h1)
                            : "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">Meta Description</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {scrapedData.metaDescription
                            ? sanitizeDisplayText(scrapedData.metaDescription)
                            : "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">CTAs</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {cleanCtas.length > 0
                            ? cleanCtas.join(" • ")
                            : "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="font-bold text-sun">Nav Links</dt>
                        <dd className="text-paper [overflow-wrap:anywhere]">
                          {cleanNavLinks.length > 0
                            ? cleanNavLinks.join(" • ")
                            : "None detected"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <p className="font-mono text-[14px] font-bold uppercase tracking-[0.06em] text-sun">
                      {"// SCORING RUBRIC"}
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {PILLARS.map((item) => (
                        <div
                          key={item.key}
                          className="rounded-control border-2 border-paper/25 bg-ink p-4"
                        >
                          <p className="font-display text-[18px] font-bold text-sun">
                            {item.name}
                          </p>
                          <p className="mt-1.5 font-sans text-[16px] leading-[1.55] text-paper">
                            {item.homeQuestion}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </details>
            </section>
          ) : null}
        </div>
    </div>
  );
}

export default function ReportPage({ params }: ReportPageProps) {
  return (
    <Suspense fallback={<ReportLoading />}>
      <ReportContent params={params} />
    </Suspense>
  );
}
