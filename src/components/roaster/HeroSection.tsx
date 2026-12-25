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

const HERO_CAL_SCORE = 68;
const HERO_CAL_BEFORE_QUOTE = "“Scheduling infrastructure for everyone.”";
const HERO_CAL_VERDICT =
  "Slogan, not a product — never mentions open-source, self-hosting, or an embeddable API.";
const HERO_CAL_AFTER_QUOTE =
  "“Open-source scheduling API you can embed or self-host.”";

interface HeroSectionProps {
  initialUser: AccountUser | null | undefined;
}

export function HeroSection({ initialUser }: HeroSectionProps) {
  const [quotaModalReason, setQuotaModalReason] =
    useState<QuotaModalReason | null>(null);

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

  const calBand = getScoreBand(HERO_CAL_SCORE);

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
          className="mx-auto max-w-6xl px-6 pt-8 pb-10 md:pt-11 md:pb-14"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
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
                className="mt-4 font-display text-[clamp(44px,6.4vw,80px)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#111111]"
              >
                Find out why your landing page leaks signups.
              </h1>

              <p className="mt-4 max-w-xl text-[18px] font-medium leading-[1.6] text-[#111111]">
                Paste your URL. Get a blunt score on 4 conversion fundamentals,
                the exact copy killing clicks, and 3 paste-ready hero rewrites.
                Free — no signup for your first roast.
              </p>

              {/* Inline Live Roast Form */}
              <div id="roast" className="mt-5 scroll-mt-24">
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
              <div className="mt-5">
                <p className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  Or peek at a real teardown:
                </p>
                <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                  {SAMPLE_TEARDOWNS.map((sample) => {
                    const band = getScoreBand(sample.score);
                    return (
                      <Link
                        key={sample.slug}
                        href={`/r/${sample.slug}`}
                        className="inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-tag border-2 border-ink bg-card/85 px-1.5 py-1 font-mono text-[11px] font-bold text-ink shadow-none transition-colors duration-100 hover:bg-card sm:gap-2 sm:px-3 sm:text-[13px] roast-focus-ring"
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

            {/* Right 5 cols: Clickable Before -> After Teardown Card */}
            <div className="min-w-0 lg:col-span-5">
              <Link
                href="/r/cal-com-preset"
                data-anim="hero-card"
                className="group block overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-hover)] focus-visible:-translate-y-0.5 lg:-rotate-[1.5deg] roast-focus-ring"
              >
                <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2 font-mono text-xs font-bold text-paper">
                  <span>SAMPLE TEARDOWN</span>
                  <span>cal.com</span>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  {/* Score Row */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.045em] text-ink tabular-nums">
                        {HERO_CAL_SCORE}
                      </span>
                      <span className="font-mono text-[15px] font-bold text-ink">
                        /100
                      </span>
                    </div>

                    <span
                      className={cn(
                        "inline-flex -rotate-[4deg] items-center rounded-tag border-2 px-3 py-1 font-display text-[13px] font-extrabold uppercase tracking-[0.06em]",
                        calBand.badgeClassName
                      )}
                    >
                      {calBand.label}
                    </span>
                  </div>

                  {/* Before Section */}
                  <div className="space-y-2 border-t-2 border-ink pt-4">
                    <span className="inline-flex items-center rounded-[2px] border border-ink bg-heat-raw-bg px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-heat-raw-fg">
                      BEFORE
                    </span>
                    <div className="rounded-[6px] border-2 border-ink bg-card px-3.5 py-2.5">
                      <p className="font-sans text-[15px] font-semibold leading-[1.4] text-ink">
                        {HERO_CAL_BEFORE_QUOTE}
                      </p>
                    </div>
                    <p className="font-sans text-[14px] font-medium leading-[1.45] text-ink/90">
                      {HERO_CAL_VERDICT}
                    </p>
                  </div>

                  {/* After Section */}
                  <div className="space-y-1.5 rounded-[6px] border-2 border-ink bg-sun px-3.5 py-3">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                      AFTER
                    </span>
                    <p className="font-sans text-[15px] font-bold leading-[1.35] text-ink">
                      {HERO_CAL_AFTER_QUOTE}
                    </p>
                  </div>
                </div>

                {/* Card Footer Strip */}
                <div className="flex items-center justify-between gap-2 border-t-2 border-ink bg-paper px-5 py-3 font-mono text-[13px] font-bold text-ink transition-colors duration-100 group-hover:bg-tint">
                  <span>Read the full Cal.com teardown</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[2.5] transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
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
