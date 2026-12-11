"use client";

import {
  ArrowRight,
  CheckCircle2,
  Mail,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { Toast } from "@/components/ui/Toast";
import { useRoastAudit } from "@/hooks/useRoastAudit";
import { notifyAccountUpdated, type AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { UrlAuditForm } from "./UrlAuditForm";

export interface DashboardAuditItem {
  slug: string;
  domain: string;
  score: number;
  verdictText: string;
  createdAtLabel: string;
  isCachedFree?: boolean;
}

interface DashboardClientProps {
  initialUser: AccountUser;
  audits: DashboardAuditItem[];
  initialUrl?: string | null;
  justVerified?: boolean;
}

export function DashboardClient({
  initialUser,
  audits,
  initialUrl = null,
  justVerified = false,
}: DashboardClientProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [emailVerified, setEmailVerified] = useState(initialUser.emailVerified);
  const [resending, setResending] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [openingSlug, setOpeningSlug] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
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
    mode: "dashboard",
    initialUrl,
    onQuotaExceeded: (reason) => setQuotaModalReason(reason),
    onEmailNotVerified: () => setEmailVerified(false),
  });

  const maxAudits = initialUser.maxAudits;
  const auditsUsed = initialUser.auditsUsed;
  const remaining = Math.max(0, maxAudits - auditsUsed);
  const quotaPercent = Math.min(
    100,
    Math.round((auditsUsed / Math.max(1, maxAudits)) * 100)
  );
  const formLocked = !emailVerified || remaining === 0;

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailVerified) {
      setToastMessage("Verify your email to unlock 5 Starter roasts.");
      return;
    }
    if (remaining === 0) {
      setQuotaModalReason("STARTER_QUOTA_EXCEEDED");
      return;
    }
    void submitAudit();
  }

  async function handleResendVerification() {
    if (resending) {
      return;
    }
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = (await res.json()) as {
        alreadyVerified?: boolean;
        message?: string;
      };
      if (data.alreadyVerified) {
        setEmailVerified(true);
        notifyAccountUpdated();
        router.refresh();
        setToastMessage("Your email is already verified.");
      } else if (res.ok) {
        setToastMessage(
          "Verification link issued. Check your inbox or local server console."
        );
      } else {
        setToastMessage(data.message ?? "Unable to issue verification link.");
      }
    } catch {
      setToastMessage("Network error while issuing verification link.");
    } finally {
      setResending(false);
    }
  }

  async function handleCheckVerified() {
    if (checkingVerify) {
      return;
    }
    setCheckingVerify(true);
    try {
      const res = await fetch("/api/account/me", { cache: "no-store" });
      const data = (await res.json()) as { user?: AccountUser | null };
      if (data.user?.emailVerified) {
        setEmailVerified(true);
        notifyAccountUpdated();
        router.refresh();
        setToastMessage("Email verified — 5 Starter roasts unlocked!");
      } else {
        setToastMessage("Still awaiting email verification.");
      }
    } catch {
      setToastMessage("Unable to refresh account status.");
    } finally {
      setCheckingVerify(false);
    }
  }

  if (isLoading) {
    return (
      <RoastLoadingView
        domain={submittedDomain}
        activeStep={activeStep}
        onCancel={handleCancelAudit}
      />
    );
  }

  return (
    <>
      <div className="space-y-10">
        {justVerified && emailVerified ? (
          <Card
            surface="paper"
            className="flex flex-wrap items-center gap-3 border-ink bg-mint px-5 py-4"
          >
            <CheckCircle2
              aria-hidden="true"
              className="h-5 w-5 shrink-0 stroke-[2.5] text-ink"
            />
            <p className="font-sans text-[17px] font-bold text-ink">
              Email verified! Your {maxAudits} Starter roasts are unlocked.
            </p>
          </Card>
        ) : null}

        {/* Account & Quota Header Card */}
        <Card surface="paper" className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Tag tone="sun">STARTER</Tag>
                <Tag tone={emailVerified ? "mint" : "ember"}>
                  {emailVerified ? "VERIFIED" : "UNVERIFIED"}
                </Tag>
                <span className="font-mono text-[14px] font-bold text-ink">
                  {initialUser.email}
                </span>
              </div>
              <h2 className="font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[36px]">
                {initialUser.name ? `${initialUser.name}'s roasts` : "Your roasts"}
              </h2>
            </div>
          </div>

          {/* Thick Quota Bar */}
          <div className="mt-6 space-y-2.5 border-t-2 border-ink pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[14px] font-bold text-ink">
                {remaining} of {maxAudits} Starter roasts remaining ({auditsUsed}{" "}
                used)
              </span>
              <span
                className={cn(
                  "rounded-tag border-2 border-ink px-2.5 py-0.5 font-mono text-[13px] font-bold text-ink",
                  remaining === 0 ? "bg-ember" : "bg-sun"
                )}
              >
                {remaining}/{maxAudits} LEFT
              </span>
            </div>

            <div
              role="meter"
              aria-label={`${auditsUsed} of ${maxAudits} Starter roasts used`}
              aria-valuemin={0}
              aria-valuemax={maxAudits}
              aria-valuenow={auditsUsed}
              className="h-3 w-full overflow-hidden rounded-tag border-2 border-ink bg-paper"
            >
              <div
                style={{ width: `${quotaPercent}%` }}
                className={cn(
                  "h-full border-r-2 border-ink transition-[width] duration-150",
                  quotaPercent === 0 && "border-r-0",
                  quotaPercent === 100 && "border-r-0",
                  remaining === 0 ? "bg-ember" : "bg-sun"
                )}
              />
            </div>
          </div>
        </Card>

        {/* Verification Lock OR Live Dashboard Roast Workbench */}
        {!emailVerified ? (
          <Card surface="sun" className="space-y-5 p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Mail aria-hidden="true" className="h-5 w-5 stroke-[2.5] text-ink" />
              <Tag tone="ember">VERIFICATION REQUIRED</Tag>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[32px]">
                Verify your email to unlock 5 roasts
              </h2>
              <p className="max-w-2xl text-[17px] leading-[1.6] text-ink">
                Unverified accounts cannot run live audits. Open the
                verification link sent to{" "}
                <span className="font-mono font-bold">{initialUser.email}</span>{" "}
                (or printed in the server console during local testing), then
                refresh.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={resending}
                onClick={handleResendVerification}
                className="w-full sm:w-auto"
              >
                <Mail aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                <span>
                  {resending ? "Issuing link..." : "Resend verification link"}
                </span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={checkingVerify}
                onClick={handleCheckVerified}
                className="w-full sm:w-auto"
              >
                <RefreshCw
                  aria-hidden="true"
                  className="h-4 w-4 stroke-[2.5]"
                />
                <span>
                  {checkingVerify ? "Checking..." : "I verified — Refresh"}
                </span>
              </Button>
            </div>
          </Card>
        ) : (
          <Card surface="card" className="space-y-4 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[28px]">
                Roast a landing page
              </h2>
              <span className="font-mono text-[13px] font-bold text-ink">
                {remaining === 0
                  ? "QUOTA EXHAUSTED (0/5 LEFT)"
                  : `${remaining} OF ${maxAudits} AVAILABLE`}
              </span>
            </div>

            <UrlAuditForm
              idPrefix="dashboard"
              formRef={formRef}
              inputRef={inputRef}
              url={url}
              onUrlChange={setUrl}
              onSubmit={handleFormSubmit}
              disabled={formLocked}
              errorMessage={errorMessage}
            />

            {remaining === 0 ? (
              <p className="font-sans text-[16px] font-semibold text-ember">
                You&apos;ve used all {maxAudits} Starter roasts. All your saved
                reports below remain permanently accessible.
              </p>
            ) : null}
          </Card>
        )}

        {/* Saved Audits Grid or Empty State */}
        <section aria-label="Saved roast history" className="space-y-6">
          <h2 className="font-display text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[32px]">
            Saved audit history
          </h2>

          {audits.length === 0 ? (
            <Card surface="paper" className="space-y-4 p-8 text-left sm:p-10">
              <Tag tone="sun">EMPTY HISTORY</Tag>
              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[28px]">
                No saved roasts yet.
              </h3>
              <p className="max-w-xl text-[17px] leading-[1.6] text-ink">
                Paste any public SaaS URL above to generate a four-pillar score,
                doneness stamp, and three hero copy rewrites saved right here.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {audits.map((item) => {
                const doneness = getDoneness(item.score);
                const isOpening = openingSlug === item.slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/r/${item.slug}`}
                    prefetch={true}
                    aria-disabled={openingSlug !== null || undefined}
                    onClick={(event) => {
                      if (openingSlug !== null) {
                        event.preventDefault();
                        return;
                      }
                      setOpeningSlug(item.slug);
                    }}
                    className={cn(
                      "block rounded-[4px] roast-focus-ring",
                      openingSlug !== null &&
                        !isOpening &&
                        "pointer-events-none opacity-70"
                    )}
                  >
                    <Card
                      surface="paper"
                      interactive
                      className="flex h-full flex-col justify-between bg-card/85 p-6 hover:bg-card"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              "inline-flex -rotate-[2deg] items-baseline rounded-tag border-2 px-3 py-1.5 font-display text-[56px] font-extrabold leading-[0.9] tracking-[-0.04em] tabular-nums shadow-none",
                              doneness.numeralChipClass
                            )}
                          >
                            {item.score}
                          </span>
                          <Stamp score={item.score} size="sm" />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                          <span className="truncate font-mono text-[15px] font-bold text-ink">
                            {item.domain}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {item.isCachedFree ? (
                              <span className="rounded-[2px] border border-[#111111] bg-[#FAF5EB] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
                                CACHED · FREE
                              </span>
                            ) : null}
                            <span className="font-mono text-[12px] text-ink">
                              {item.createdAtLabel}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3">
                          <ScoreBar
                            score={item.score}
                            height={12}
                            trackBg="paper"
                          />
                        </div>

                        <p className="mt-4 line-clamp-2 text-[17px] leading-[1.6] text-ink">
                          {item.verdictText}
                        </p>
                      </div>

                      <div className="mt-6 border-t-2 border-ink pt-4">
                        <span className="inline-flex items-center gap-2 font-sans text-[17px] font-bold text-ink underline decoration-2 underline-offset-4">
                          <span>{isOpening ? "Opening…" : "Open report"}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 stroke-[2.5]"
                          />
                        </span>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <QuotaModal
        reason={quotaModalReason}
        onClose={() => setQuotaModalReason(null)}
      />
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
