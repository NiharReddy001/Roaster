"use client";

import { ArrowRight, Lock, Sparkles } from "lucide-react";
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
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { UrlAuditForm } from "./UrlAuditForm";

const SAMPLE_PILLS = [
  { label: "Resend · 78", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", score: 74, slug: "posthog-com-preset" },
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
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="demo" initialUser={initialUser} />

      <main className="relative z-10 flex-1 overflow-x-clip">
        {isLoading ? (
          <RoastLoadingView
            domain={submittedDomain}
            activeStep={activeStep}
            onCancel={handleCancelAudit}
          />
        ) : (
          <section
            aria-label="Free Demo Mode"
            className="roast-dot-grid relative w-full py-10 sm:py-14 lg:py-16"
          >
            <div className="mx-auto max-w-[920px] space-y-8 px-4 sm:px-6">
              {/* Demo Mode Banner */}
              <div className="inline-flex flex-wrap items-center gap-3 rounded-control border-2 border-ink bg-sun px-4 py-2.5 shadow-button">
                <Sparkles aria-hidden="true" className="h-4 w-4 stroke-[2.5] text-ink" />
                <span className="font-mono text-[13px] font-bold tracking-[0.04em] text-ink sm:text-[14px]">
                  DEMO MODE · 1 FREE ROAST PER IP
                </span>
              </div>

              {initialUser ? (
                <Card surface="card" className="space-y-6 p-6 sm:p-10">
                  <Tag tone="sun">SIGNED IN AS {initialUser.email}</Tag>
                  <h1 className="font-display text-[clamp(34px,5vw,56px)] font-extrabold leading-[1.0] tracking-[-0.035em] text-ink">
                    Run live roasts from your Dashboard.
                  </h1>
                  <p className="max-w-2xl text-[18px] leading-[1.6] text-ink">
                    Your account has{" "}
                    <span className="font-mono font-bold">
                      {remaining} of {initialUser.maxAudits}
                    </span>{" "}
                    Starter roasts remaining, with every completed report saved
                    to your history.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={
                        initialUrl
                          ? `/dashboard?url=${encodeURIComponent(initialUrl)}`
                          : "/dashboard"
                      }
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                      })}
                    >
                      <span>Go to Dashboard</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>
                  </div>
                </Card>
              ) : (
                <Card surface="card" className="space-y-6 p-6 sm:p-10">
                  <div className="space-y-3">
                    <h1 className="font-display text-[clamp(36px,5.5vw,60px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
                      Try one live landing page roast.
                    </h1>
                    <p className="max-w-2xl text-[18px] leading-[1.6] text-ink">
                      Paste a URL below to test Roaster on any public SaaS
                      page. Each IP gets 1 free live demo audit; create and
                      verify a Starter account for 5 full roasts.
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
                    <Card surface="sun" className="space-y-5 p-6 sm:p-7">
                      <div className="flex items-center gap-2.5">
                        <Lock
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 stroke-[2.5] text-ink"
                        />
                        <span className="font-mono text-[14px] font-bold uppercase tracking-[0.04em] text-ink">
                          IP DEMO QUOTA USED (1/1)
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h2 className="font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[30px]">
                          Sign up &amp; verify your account for 5 roasts
                        </h2>
                        <p className="text-[17px] leading-[1.6] text-ink">
                          Your free IP demo roast has been used. Verify a free
                          Starter account to unlock 5 live audits and saved
                          teardown history.
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <Link
                          href="/signup"
                          className={buttonStyles({
                            variant: "primary",
                            size: "lg",
                            className: "w-full sm:w-auto",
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
                          className="w-full sm:w-auto"
                        >
                          <span>Continue with Google</span>
                        </Button>

                        <Link
                          href="/login"
                          className={buttonStyles({
                            variant: "secondary",
                            size: "lg",
                            className: "w-full sm:w-auto",
                          })}
                        >
                          <span>Log in</span>
                        </Link>
                      </div>
                    </Card>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 border-t-2 border-ink pt-5">
                    <span className="font-sans text-[16px] font-bold text-ink">
                      Or read instant samples:
                    </span>
                    {SAMPLE_PILLS.map((sample) => {
                      const doneness = getDoneness(sample.score);
                      return (
                        <Link
                          key={sample.slug}
                          href={`/r/${sample.slug}`}
                          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-tag border-2 border-ink bg-paper px-3.5 py-1.5 font-mono text-[14px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 rounded-[3px] border-2 border-ink",
                              doneness.squareFillClass
                            )}
                          />
                          <span>{sample.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <QuotaModal
        reason={quotaModalReason}
        onClose={() => setQuotaModalReason(null)}
      />
    </div>
  );
}
