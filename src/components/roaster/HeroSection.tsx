"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRoastAudit } from "@/hooks/useRoastAudit";
import type { AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { getScoreBand } from "@/lib/scoring-metadata";
import { SAMPLE_TEARDOWNS } from "@/lib/validateRoastUrl";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { RoastUrlForm } from "./RoastUrlForm";

interface HeroSamplePreview {
  domain: string;
  label: string;
  slug: string;
  score: number;
  beforeQuote: string;
  verdict: string;
  afterQuote: string;
}

const HERO_SAMPLES: readonly HeroSamplePreview[] = [
  {
    domain: "cal.com",
    label: "Cal.com",
    slug: "cal-com-preset",
    score: 68,
    beforeQuote: "“Scheduling infrastructure for everyone.”",
    verdict:
      "Slogan, not a product — never mentions open-source, self-hosting, or an embeddable API.",
    afterQuote: "“Open-source scheduling API you can embed or self-host.”",
  },
  {
    domain: "resend.com",
    label: "Resend",
    slug: "resend-com-preset",
    score: 78,
    beforeQuote: "“Get Started”",
    verdict:
      "Strong developer H1, then a vague button that hides whether signup needs a card or gives an API key.",
    afterQuote: "“Get free API key — 3,000 free monthly emails included.”",
  },
  {
    domain: "posthog.com",
    label: "PostHog",
    slug: "posthog-com-preset",
    score: 74,
    beforeQuote: "“How developers build successful products”",
    verdict:
      "Backs its free tier with real numbers, yet the headline hides analytics, replay, and feature flags.",
    afterQuote:
      "“Analytics, session replay, and feature flags in one platform.”",
  },
] as const;

interface HeroSectionProps {
  initialUser: AccountUser | null | undefined;
}

export function HeroSection({ initialUser }: HeroSectionProps) {
  const [quotaModalReason, setQuotaModalReason] =
    useState<QuotaModalReason | null>(null);
  const [activeDomain, setActiveDomain] =
    useState<HeroSamplePreview["domain"]>("cal.com");

  const auditMode = initialUser ? "dashboard" : "demo";
  const {
    url,
    setUrl,
    isLoading,
    activeStep,
    submittedDomain,
    errorMessage,
    submitAudit,
    handleCancelAudit,
  } = useRoastAudit({
    mode: auditMode,
    onQuotaExceeded: (reason) => setQuotaModalReason(reason),
  });

  const activeSample =
    HERO_SAMPLES.find((sample) => sample.domain === activeDomain) ??
    HERO_SAMPLES[0]!;
  const activeBand = getScoreBand(activeSample.score);

  return (
    <>
      {isLoading ? (
        <RoastLoadingView
          domain={submittedDomain}
          activeStep={activeStep}
          onCancel={handleCancelAudit}
        />
      ) : (
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-6xl px-6 pt-4 pb-8 md:pt-6 md:pb-10"
        >
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
            {/* Left 7 cols */}
            <div className="min-w-0 lg:col-span-7">
              <div className="inline-flex w-fit max-w-full items-center gap-1.5 whitespace-nowrap rounded-[2px] border-2 border-[#111111] bg-sun px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.02em] text-[#111111] sm:gap-2 sm:px-2.5 sm:text-xs sm:tracking-wider">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#E84828] sm:h-2 sm:w-2"
                />
                <span>BRUTALLY HONEST ROASTS · FREE IN 30S</span>
              </div>

              <h1
                id="hero-heading"
                data-anim="hero-headline"
                className="mt-3 font-display text-[clamp(42px,6vw,74px)] font-extrabold leading-[0.96] tracking-[-0.04em] text-[#111111]"
              >
                Find out why your landing page leaks signups.
              </h1>

              <p className="mt-3 max-w-xl text-[17px] font-medium leading-[1.55] text-[#111111] sm:text-[18px]">
                Paste your URL. Get a blunt score on 4 conversion fundamentals,
                the exact copy killing clicks, and 3 paste-ready hero rewrites.
                Free — no signup for your first roast.
              </p>

              {/* Inline Live Roast Form */}
              <div id="roast" className="mt-4 scroll-mt-24">
                <RoastUrlForm
                  id="hero-roast-url"
                  source="home"
                  mode={auditMode}
                  url={url}
                  onUrlChange={setUrl}
                  errorMessage={errorMessage}
                  isSubmitting={isLoading}
                  onValidSubmit={(normalizedUrl) => {
                    void submitAudit(normalizedUrl);
                  }}
                />
              </div>

              {/* Quiet Sample Peek Row */}
              <div className="mt-4">
                <p className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  Or peek at a real teardown:
                </p>
                <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                  {SAMPLE_TEARDOWNS.map((sample) => {
                    const band = getScoreBand(sample.score);
                    return (
                      <Link
                        key={sample.slug}
                        href={`/r/${sample.slug}`}
                        className="inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-tag border-2 border-ink bg-card/85 px-1.5 py-1 font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0_0_#15110e] transition-all duration-150 ease-out hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-card hover:shadow-[3px_3px_0_0_#15110e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:gap-2 sm:px-3 sm:text-[13px]"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-2.5 w-2.5 shrink-0 rounded-[2px] border border-[#111111] sm:h-3 sm:w-3",
                            band.squareFillClassName
                          )}
                        />
                        <span>{sample.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 cols: Crisp Non-Rotated Interactive Sample Teardown Switcher */}
            <div className="min-w-0 lg:col-span-5">
              <div
                data-anim="hero-card"
                className="rotate-0 overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]"
              >
                {/* Clickable Domain Tab Bar */}
                <div
                  role="tablist"
                  aria-label="Sample teardown preview"
                  className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-ink px-3 py-2 font-mono text-xs font-bold"
                >
                  <span className="hidden pl-1 text-[11px] tracking-wider text-[#E4E4E7] sm:inline">
                    SAMPLE
                  </span>
                  <div className="flex flex-1 items-center gap-1 sm:flex-initial">
                    {HERO_SAMPLES.map((sample) => {
                      const isActive = sample.domain === activeSample.domain;
                      return (
                        <button
                          key={sample.domain}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveDomain(sample.domain)}
                          className={cn(
                            "flex-1 cursor-pointer whitespace-nowrap rounded-[4px] border px-2 py-1 font-mono text-[11px] font-bold transition-all duration-150 ease-out active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun sm:flex-initial sm:px-2.5",
                            isActive
                              ? "border-sun bg-sun text-ink"
                              : "border-transparent bg-transparent text-[#E4E4E7] hover:border-[#E4E4E7]/40 hover:text-sun"
                          )}
                        >
                          {sample.domain}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clickable Teardown Body & Footer */}
                <Link
                  href={`/r/${activeSample.slug}`}
                  className="group block transition-all duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black"
                >
                  <div
                    key={activeSample.domain}
                    className="roast-hero-switch space-y-4 p-5 sm:p-6"
                  >
                    {/* Score Row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.045em] text-ink tabular-nums">
                          {activeSample.score}
                        </span>
                        <span className="font-mono text-[15px] font-bold text-ink">
                          /100
                        </span>
                      </div>

                      <span
                        className={cn(
                          "inline-flex -rotate-[3deg] items-center rounded-tag border-2 px-3 py-1 font-display text-[13px] font-extrabold uppercase tracking-[0.06em]",
                          activeBand.badgeClassName
                        )}
                      >
                        {activeBand.label}
                      </span>
                    </div>

                    {/* Before Section */}
                    <div className="space-y-2 border-t-2 border-ink pt-4">
                      <span className="inline-flex items-center rounded-[2px] border border-ink bg-heat-raw-bg px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-heat-raw-fg">
                        BEFORE
                      </span>
                      <div className="rounded-[6px] border-2 border-ink bg-card px-3.5 py-2.5">
                        <p className="font-sans text-[15px] font-semibold leading-[1.4] text-ink">
                          {activeSample.beforeQuote}
                        </p>
                      </div>
                      <p className="min-h-[2.9rem] font-sans text-[14px] font-medium leading-[1.45] text-ink/90">
                        {activeSample.verdict}
                      </p>
                    </div>

                    {/* After Section */}
                    <div className="space-y-1.5 rounded-[6px] border-2 border-ink bg-sun px-3.5 py-3">
                      <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                        AFTER
                      </span>
                      <p className="min-h-[2.7rem] font-sans text-[15px] font-bold leading-[1.35] text-ink">
                        {activeSample.afterQuote}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Strip */}
                  <div className="flex items-center justify-between gap-2 border-t-2 border-ink bg-paper px-5 py-3 font-mono text-[13px] font-bold text-ink transition-colors duration-150 ease-out group-hover:bg-tint">
                    <span>{`Read the full ${activeSample.label} teardown`}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <QuotaModal
        reason={quotaModalReason}
        onClose={() => setQuotaModalReason(null)}
      />
    </>
  );
}
