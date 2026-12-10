"use client";

import { ArrowRight, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { Toast } from "@/components/ui/Toast";
import { notifyAccountUpdated, type AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";

export interface DashboardAuditItem {
  slug: string;
  domain: string;
  score: number;
  verdictText: string;
  createdAtLabel: string;
}

interface DashboardClientProps {
  initialUser: AccountUser;
  audits: DashboardAuditItem[];
}

export function DashboardClient({
  initialUser,
  audits,
}: DashboardClientProps) {
  const [auditsUsed, setAuditsUsed] = useState(initialUser.auditsUsed);
  const [resetting, setResetting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const maxAudits = initialUser.maxAudits;
  const remaining = Math.max(0, maxAudits - auditsUsed);
  const quotaPercent = Math.min(
    100,
    Math.round((auditsUsed / Math.max(1, maxAudits)) * 100)
  );

  async function handleResetQuota() {
    setResetting(true);
    try {
      const res = await fetch("/api/account/reset-demo-quota", {
        method: "POST",
      });
      if (res.ok) {
        setAuditsUsed(0);
        notifyAccountUpdated();
        setToastMessage("Starter demo quota reset to 5 roasts");
      } else {
        setToastMessage("Unable to reset quota");
      }
    } catch {
      setToastMessage("Network error while resetting quota");
    } finally {
      setResetting(false);
    }
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        {/* Account & Quota Header Card */}
        <Card surface="card" className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <Tag tone="sun">STARTER</Tag>
                <span className="font-mono text-[14px] font-bold text-ink">
                  {initialUser.email}
                </span>
              </div>
              <h1 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[42px]">
                {initialUser.name ? `${initialUser.name}'s roasts` : "Your roasts"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {auditsUsed > 0 ? (
                <Button
                  variant="secondary"
                  size="md"
                  disabled={resetting}
                  onClick={handleResetQuota}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                  <span>
                    {resetting ? "Resetting..." : "[Demo] Reset 5 roasts"}
                  </span>
                </Button>
              ) : null}

              <Link
                href="/"
                className={buttonStyles({
                  variant: "primary",
                  size: "md",
                  className: "w-full sm:w-auto",
                })}
              >
                <Plus aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                <span>New roast</span>
              </Link>
            </div>
          </div>

          {/* Thick Quota Bar reusing ScoreBar styling */}
          <div className="mt-6 space-y-2.5 border-t-2 border-ink pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[14px] font-bold text-ink">
                {auditsUsed} of {maxAudits} Starter roasts used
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

        {/* Saved Audits Grid or Empty State */}
        {audits.length === 0 ? (
          <Card surface="paper" className="space-y-5 p-8 text-left sm:p-10">
            <Tag tone="sun">EMPTY HISTORY</Tag>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[34px]">
              No saved roasts yet.
            </h2>
            <p className="max-w-xl text-[18px] leading-[1.6] text-ink">
              Run your first live landing page audit to see its 4-pillar score,
              doneness stamp, and copy rewrites saved right here.
            </p>
            <div>
              <Link
                href="/"
                className={buttonStyles({
                  variant: "primary",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                <Plus aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                <span>Run your first roast</span>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {audits.map((item) => {
              const doneness = getDoneness(item.score);
              return (
                <Link
                  key={item.slug}
                  href={`/r/${item.slug}`}
                  className="block rounded-card roast-focus-ring"
                >
                  <Card
                    surface="card"
                    interactive
                    className="flex h-full flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "inline-flex items-baseline rounded-tag border-2 px-3 py-1.5 font-display text-[56px] font-extrabold leading-[0.9] tracking-[-0.04em] tabular-nums shadow-button",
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
                        <span className="font-mono text-[13px] text-ink">
                          {item.createdAtLabel}
                        </span>
                      </div>

                      <div className="mt-3">
                        <ScoreBar score={item.score} height={12} trackBg="paper" />
                      </div>

                      <p className="mt-4 line-clamp-2 text-[17px] leading-[1.6] text-ink">
                        {item.verdictText}
                      </p>
                    </div>

                    <div className="mt-6 border-t-2 border-ink pt-4">
                      <span className="inline-flex items-center gap-2 font-sans text-[17px] font-bold text-ink underline decoration-2 underline-offset-4">
                        <span>Open report</span>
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
      </div>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
