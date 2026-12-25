"use client";

import { ArrowRight, Lock } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { useRoastAudit } from "@/hooks/useRoastAudit";
import type { AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { getScoreBand } from "@/lib/scoring-metadata";
import {
  FREE_LIVE_ROAST_LIMIT,
  SAMPLE_TEARDOWNS,
  STARTER_FREE_ROAST_LIMIT,
} from "@/lib/validateRoastUrl";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { RoastUrlForm } from "./RoastUrlForm";

const PROOF_ITEMS = [
  {
    code: "01 · LIVE SCRAPE",
    detail: "Reads your actual H1, CTAs, and copy.",
  },
  {
    code: "02 · 4-PILLAR SCORE",
    detail: "0–100 rubric across 4 conversion pillars.",
  },
  {
    code: "03 · READY REWRITES",
    detail: "Concrete before/after hero copy.",
  },
] as const;

interface DemoWorkbenchProps {
  initialUser: AccountUser | null;
  initialUrl?: string | null;
  initialDemoExhausted?: boolean;
}

export function DemoWorkbench({
  initialUser,
  initialUrl = null,
  initialDemoExhausted = false,
}: DemoWorkbenchProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [demoExhausted, setDemoExhausted] = useState(initialDemoExhausted);
  const [quotaModalReason, setQuotaModalReason] =
    useState<QuotaModalReason | null>(null);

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
    mode: "demo",
    initialUrl,
    onQuotaExceeded: (reason) => {
      if (reason === "GUEST_QUOTA_EXCEEDED") {
        setDemoExhausted(true);
      }
      setQuotaModalReason(reason);
    },
  });

  const remaining = initialUser
    ? Math.max(0, initialUser.maxAudits - initialUser.auditsUsed)
    : 0;

  return (
    <>
      <div className="overflow-x-clip">
        {isLoading ? (
          <RoastLoadingView
            domain={submittedDomain}
            activeStep={activeStep}
            onCancel={handleCancelAudit}
          />
        ) : (
          <section
            aria-label="Live Roast"
            className="mx-auto max-w-3xl px-6 py-12"
          >
            <div className="overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]">
              {/* Flush Straight Top Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] bg-sun px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                <span>LIVE ROAST</span>
                <span>
                  {FREE_LIVE_ROAST_LIMIT} FREE LIVE ROAST · NO ACCOUNT NEEDED
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {initialUser ? (
                  <>
                    <Tag tone="sun">SIGNED IN AS {initialUser.email}</Tag>
                    <h1 className="font-display text-[clamp(30px,5vw,44px)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#111111]">
                      Run live roasts from your Dashboard.
                    </h1>
                    <p className="text-[17px] leading-[1.6] text-[#111111]">
                      Your account has{" "}
                      <span className="font-mono font-bold">
                        {remaining} of {initialUser.maxAudits}
                      </span>{" "}
                      Starter roasts remaining, with every completed report
                      saved to your history.
                    </p>
                    <div>
                      <Link
                        href={
                          initialUrl
                            ? `/dashboard?url=${encodeURIComponent(initialUrl)}`
                            : "/dashboard"
                        }
                        prefetch={true}
                        className={buttonStyles({
                          variant: "primary",
                          size: "lg",
                          className: "rounded-[4px]",
                        })}
                      >
                        <span>Go to Dashboard</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 stroke-[2.5]"
                        />
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2.5">
                      <h1 className="font-display text-[clamp(32px,5vw,48px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#111111]">
                        Roast a landing page live.
                      </h1>
                      <p className="text-[17px] leading-[1.6] text-[#111111]">
                        Paste a public SaaS URL. We&apos;ll read your hero,
                        score 4 conversion fundamentals, and rewrite it on the
                        spot.
                      </p>
                    </div>

                    <RoastUrlForm
                      id="demo-roast-url"
                      source="demo"
                      mode="demo"
                      inputRef={inputRef}
                      url={url}
                      onUrlChange={setUrl}
                      errorMessage={errorMessage}
                      isSubmitting={isLoading}
                      disabled={demoExhausted}
                      onDisabledSubmit={() =>
                        setQuotaModalReason("GUEST_QUOTA_EXCEEDED")
                      }
                      onValidSubmit={(normalizedUrl) => {
                        if (demoExhausted) {
                          setQuotaModalReason("GUEST_QUOTA_EXCEEDED");
                          return;
                        }
                        void submitAudit(normalizedUrl);
                      }}
                    />

                    {demoExhausted ? (
                      <Card
                        surface="sun"
                        className="space-y-5 rounded-[4px] p-6 shadow-[4px_4px_0_#111111]"
                      >
                        <div className="flex items-center gap-2.5">
                          <Lock
                            aria-hidden="true"
                            className="h-5 w-5 shrink-0 stroke-[2.5] text-[#111111]"
                          />
                          <span className="font-mono text-[13px] font-bold uppercase tracking-wider text-[#111111]">
                            FREE ROAST USED ({FREE_LIVE_ROAST_LIMIT}/
                            {FREE_LIVE_ROAST_LIMIT})
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h2 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#111111] sm:text-[28px]">
                            Sign up &amp; verify your account for{" "}
                            {STARTER_FREE_ROAST_LIMIT} roasts
                          </h2>
                          <p className="text-[16px] leading-[1.6] text-[#111111]">
                            Your free live roast has been used. Verify a free
                            Starter account to unlock {STARTER_FREE_ROAST_LIMIT}{" "}
                            live audits and saved teardown history.
                          </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                          <Link
                            href="/signup"
                            prefetch={true}
                            className={buttonStyles({
                              variant: "primary",
                              size: "lg",
                              className: "w-full rounded-[4px] sm:w-auto",
                            })}
                          >
                            <span>
                              Sign up &amp; verify for{" "}
                              {STARTER_FREE_ROAST_LIMIT} roasts
                            </span>
                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 stroke-[2.5]"
                            />
                          </Link>

                          <Button
                            type="button"
                            variant="secondary"
                            size="lg"
                            onClick={() =>
                              signIn("google", { callbackUrl: "/dashboard" })
                            }
                            className="w-full rounded-[4px] sm:w-auto"
                          >
                            <span>Continue with Google</span>
                          </Button>

                          <Link
                            href="/login"
                            prefetch={true}
                            className={buttonStyles({
                              variant: "secondary",
                              size: "lg",
                              className: "w-full rounded-[4px] sm:w-auto",
                            })}
                          >
                            <span>Log in</span>
                          </Link>
                        </div>
                      </Card>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            {/* 3-Column Horizontal Proof Bar */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PROOF_ITEMS.map((item) => (
                <div
                  key={item.code}
                  className="rounded-card border-2 border-ink bg-paper px-4 py-3 shadow-none"
                >
                  <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#111111]">
                    {item.code}
                  </p>
                  <p className="mt-1 font-sans text-[14px] font-medium leading-[1.45] text-[#111111]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Visually Separate Pre-Made Reports Block */}
            <div className="mt-10 rounded-card border-2 border-dashed border-ink/40 bg-paper/70 px-5 py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink/80">
                Rather browse pre-made reports? (Uses 0 live roasts)
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {SAMPLE_TEARDOWNS.map((sample) => {
                  const band = getScoreBand(sample.score);
                  return (
                    <Link
                      key={sample.slug}
                      href={`/r/${sample.slug}`}
                      prefetch={true}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-tag border-2 border-ink/70 bg-card px-3 py-1 font-mono text-[13px] font-bold text-ink shadow-none transition-colors duration-100 hover:border-ink hover:bg-tint roast-focus-ring"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 rounded-[2px] border border-[#111111]",
                          band.squareFillClassName
                        )}
                      />
                      <span>{sample.demoLabel}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      <QuotaModal
        reason={quotaModalReason}
        onClose={() => setQuotaModalReason(null)}
      />
    </>
  );
}
