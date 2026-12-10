import { and, eq } from "drizzle-orm";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { CopyReportLinkButton } from "@/components/roaster/CopyReportLinkButton";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
import { PillarsSection } from "@/components/roaster/PillarsSection";
import { RewritesSection } from "@/components/roaster/RewritesSection";
import { BandBadge } from "@/components/ui/BandBadge";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { StripeGuideRails } from "@/components/ui/StripeGuideRails";
import { db } from "@/db";
import { audits } from "@/db/schema";
import { normalizeAuditForView } from "@/lib/roast";
import ReportLoading from "./loading";

interface ReportPageProps {
  params: Promise<{ slug: string }>;
}

const SCORING_RUBRIC = [
  {
    name: "5-Second Clarity",
    detail:
      "Can a first-time visitor tell what the product is and who it serves within 5 seconds?",
  },
  {
    name: "Value Specificity",
    detail:
      "Concrete mechanisms, numbers, or workflows vs. generic positioning claims.",
  },
  {
    name: "CTA Friction",
    detail:
      "Whether the primary action names a concrete next step instead of generic 'Get Started'.",
  },
  {
    name: "Trust Signals",
    detail:
      "Customer logos, compliance posture, usage volume, or transparent pricing above the fold.",
  },
] as const;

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
  const audit = await getCompletedAuditBySlug(slug);

  if (!audit || !audit.auditResult) {
    notFound();
  }

  const report = normalizeAuditForView(audit.auditResult);
  const score = audit.overallScore ?? report.overallScore;
  const domain = getDomainLabel(audit.normalizedUrl);
  const scrapedData = audit.scrapedData;

  const sortedPillars = [...report.pillars].sort((a, b) => a.score - b.score);
  const priorityPillar =
    report.pillars.find((p) => p.key === report.priorityPillarKey) ??
    sortedPillars[0];

  const ctasCount = scrapedData?.ctas.length ?? 0;
  const navCount = scrapedData?.navLinks.length ?? 0;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F6F9FC]">
      <StripeGuideRails />
      <Navbar mode="report" slug={audit.slug} />

      <main className="relative z-10 mx-auto grid w-full max-w-[1120px] flex-1 grid-cols-1 items-start gap-8 px-6 py-10 lg:grid-cols-12">
        {/* Left Sticky Rail */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="stripe-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <a
                  href={audit.normalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1.5 text-[16px] font-semibold tracking-[-0.015em] text-[#0A2540] transition-colors duration-150 hover:text-[#635BFF] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2 [overflow-wrap:anywhere]"
                >
                  <span className="truncate">{domain}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#697386]"
                  />
                </a>
                <p className="mt-1 font-mono text-[12px] text-[#697386]">
                  {formatReadableDate(audit.createdAt)}
                </p>
              </div>

              {audit.isPreset ? (
                <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-[#635BFF]/20 bg-[#635BFF]/[0.08] px-2.5 text-[11.5px] font-medium text-[#5248E5]">
                  Sample
                </span>
              ) : null}
            </div>

            <div className="mt-6 flex flex-col items-center border-y border-[#F0F4F8] py-6">
              <ScoreRing score={score} size={120} strokeWidth={8} />
              <BandBadge score={score} className="mt-3.5" />
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#697386]">
                Pillar summary
              </p>
              <div className="space-y-1">
                {sortedPillars.map((pillar) => (
                  <a
                    key={pillar.key}
                    href={`#pillar-${pillar.key}`}
                    className="group flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors duration-150 hover:bg-[#F6F9FC] focus-visible:outline-2 focus-visible:outline-[#635BFF]"
                  >
                    <span className="truncate text-[13px] font-medium text-[#425466] group-hover:text-[#0A2540]">
                      {pillar.name}
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5">
                      <ScoreBar
                        score={pillar.score}
                        height={4}
                        className="w-14"
                      />
                      <span className="w-7 text-right font-mono text-[12px] font-medium tabular-nums text-[#0A2540]">
                        {pillar.score}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-[#F0F4F8] pt-5">
              <CopyReportLinkButton slug={audit.slug} />
            </div>
          </div>
        </aside>

        {/* Right Report Column */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Executive Verdict Card */}
          <section
            id="verdict"
            aria-label="Executive Verdict"
            className="stripe-surface scroll-mt-24 border-t-2 border-t-[#635BFF] p-7"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#635BFF]">
              EXECUTIVE VERDICT
            </p>

            <h1 className="mt-2.5 text-[19px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#0A2540] sm:text-[21px] [overflow-wrap:anywhere]">
              {report.verdict}
            </h1>

            {priorityPillar ? (
              <div className="mt-5 rounded-lg border border-[#E3E8EE] bg-[#F6F9FC] p-4">
                <p className="text-[13px] font-semibold text-[#0A2540]">
                  Highest-leverage fix: {priorityPillar.name} —{" "}
                  <span className="font-mono tabular-nums">
                    {priorityPillar.score}/100
                  </span>
                </p>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-[#425466] [overflow-wrap:anywhere]">
                  {priorityPillar.fix ?? priorityPillar.explanation}
                </p>
              </div>
            ) : null}
          </section>

          {/* 4-Pillar Diagnostic Cards */}
          <PillarsSection pillars={report.pillars} />

          {/* Hero Copy Rewrites Card */}
          <RewritesSection
            rewrites={report.rewrites}
            domain={domain}
            currentH1={scrapedData?.h1 ?? null}
            currentSubcopy={scrapedData?.metaDescription ?? null}
            detectedCtas={scrapedData?.ctas ?? []}
          />

          {/* Extracted Page Data & Methodology */}
          {scrapedData ? (
            <section
              id="data"
              aria-label="Extracted Page Data and Methodology"
              className="scroll-mt-24"
            >
              <details className="stripe-surface group overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 select-none transition-colors duration-150 hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#635BFF] [&::-webkit-details-marker]:hidden">
                  <span className="text-[15px] font-semibold text-[#0A2540]">
                    Inspect extracted data &amp; methodology
                  </span>
                  <span className="flex shrink-0 items-center gap-3 font-mono text-[12.5px] text-[#697386]">
                    <span>
                      {ctasCount} CTAs · {navCount} nav links
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
                    />
                  </span>
                </summary>

                <div className="space-y-6 border-t border-[#E3E8EE] p-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#697386]">
                      Scoring Rubric
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {SCORING_RUBRIC.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-lg border border-[#E3E8EE] bg-[#F6F9FC] p-3.5"
                        >
                          <p className="text-[13.5px] font-semibold text-[#0A2540]">
                            {item.name}
                          </p>
                          <p className="mt-1 text-[13px] leading-[1.55] text-[#425466]">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#697386]">
                      Extracted Page Fields
                    </p>
                    <dl className="mt-3 divide-y divide-[#E3E8EE] border-y border-[#E3E8EE] text-[13.5px]">
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          Final URL
                        </dt>
                        <dd className="font-mono text-[12.5px] text-[#0A2540] [overflow-wrap:anywhere]">
                          {scrapedData.finalUrl}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          Title
                        </dt>
                        <dd className="text-[#0A2540] [overflow-wrap:anywhere]">
                          {scrapedData.title || "None"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          H1
                        </dt>
                        <dd className="text-[#0A2540] [overflow-wrap:anywhere]">
                          {scrapedData.h1 ?? "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          Meta Description
                        </dt>
                        <dd className="text-[#425466] [overflow-wrap:anywhere]">
                          {scrapedData.metaDescription ?? "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          CTAs
                        </dt>
                        <dd className="font-mono text-[12.5px] text-[#0A2540] [overflow-wrap:anywhere]">
                          {scrapedData.ctas.length > 0
                            ? scrapedData.ctas.join(" · ")
                            : "None detected"}
                        </dd>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="font-mono text-[12.5px] text-[#697386]">
                          Nav Links
                        </dt>
                        <dd className="font-mono text-[12.5px] text-[#425466] [overflow-wrap:anywhere]">
                          {scrapedData.navLinks.length > 0
                            ? scrapedData.navLinks.join(" · ")
                            : "None detected"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </details>
            </section>
          ) : null}
        </div>
      </main>

      <Footer />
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
