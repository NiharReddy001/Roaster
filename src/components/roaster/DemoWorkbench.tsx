"use client";

import { ArrowRight, Lock } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { Tag } from "@/components/ui/Tag";
import { useRoastAudit } from "@/hooks/useRoastAudit";
import type { AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { UrlAuditForm } from "./UrlAuditForm";

const SAMPLE_PILLS = [
  { label: "Resend · 78", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", score: 74, slug: "posthog-com-preset" },
] as const;

const PROOF_ITEMS = [
  {
    code: "01 · LIVE SCRAPE",
    detail: "Reads your actual H1, CTAs, and copy.",
  },
  {
    code: "02 · 4-PILLAR SCORE",
    detail: "Weighted 0–100 conversion rubric.",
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demoExhausted) {
      setQuotaModalReason("GUEST_QUOTA_EXCEEDED");
      return;
    }
    void submitAudit();
  }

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
            aria-label="Free Demo Mode"
            className="mx-auto max-w-3xl px-6 py-12"
          >
            <div className="overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]">
              {/* Flush Straight Top Status Bar */}
              <div className="flex items-center justify-between border-b-2 border-[#111111] bg-sun px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                <span>DEMO MODE</span>
                <span>1 FREE ROAST PER IP</span>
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
                        Try one live landing page roast.
                      </h1>
                      <p className="text-[17px] leading-[1.6] text-[#111111]">
                        Paste any public SaaS URL below. Each IP gets 1 free
                        demo audit; verify a Starter account for 5 full roasts.
                      </p>
                    </div>

                    <UrlAuditForm
                      idPrefix="demo"
                      inputRef={inputRef}
                      url={url}
                      onUrlChange={setUrl}
                      onSubmit={handleSubmit}
                      disabled={demoExhausted}
                      errorMessage={errorMessage}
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
                            IP DEMO QUOTA USED (1/1)
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h2 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#111111] sm:text-[28px]">
                            Sign up &amp; verify your account for 5 roasts
                          </h2>
                          <p className="text-[16px] leading-[1.6] text-[#111111]">
                            Your free IP demo roast has been used. Verify a
                            free Starter account to unlock 5 live audits and
                            saved teardown history.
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
                            <span>Sign up &amp; verify for 5 roasts</span>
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

                    {/* Single Instant Samples Strip */}
                    <div className="flex flex-wrap items-center gap-2.5 border-t-2 border-[#111111] pt-5">
                      <span className="font-mono text-[13px] font-bold uppercase tracking-wider text-[#111111]">
                        Instant samples:
                      </span>
                      {SAMPLE_PILLS.map((sample) => {
                        const doneness = getDoneness(sample.score);
                        return (
                          <Link
                            key={sample.slug}
                            href={`/r/${sample.slug}`}
                            prefetch={true}
                            className="inline-flex min-h-[40px] items-center gap-2 rounded-tag border-2 border-ink bg-paper px-3 py-1 font-mono text-[13px] font-bold text-ink shadow-none transition-colors duration-100 hover:bg-tint roast-focus-ring"
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-3 w-3 shrink-0 rounded-[2px] border border-[#111111]",
                                doneness.squareFillClass
                              )}
                            />
                            <span>{sample.label}</span>
                          </Link>
                        );
                      })}
                    </div>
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
