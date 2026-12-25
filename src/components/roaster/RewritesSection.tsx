"use client";

import { Check, Copy } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedTabs, type TabOption } from "@/components/ui/SegmentedTabs";
import { Tag } from "@/components/ui/Tag";
import { Toast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import type { NormalizedRewrite } from "@/lib/roast";
import { sanitizeCtaList, sanitizeDisplayText } from "@/lib/sanitizeDisplayText";

const ANGLE_TABS: readonly TabOption<NormalizedRewrite["angle"]>[] = [
  { value: "Outcome-Focused", label: "Outcome-Focused" },
  { value: "Developer-Direct", label: "Developer-Direct" },
  { value: "Pain-Point Driven", label: "Pain-Point Driven" },
];

interface RewritesSectionProps {
  rewrites: NormalizedRewrite[];
  domain: string;
  currentH1: string | null;
  currentSubcopy: string | null;
  detectedCtas: string[];
}

function renderWithPlaceholders(text: string): ReactNode {
  const parts = text.split(/(\[[^\]\n]+\])/g);
  if (parts.length === 1) {
    return text;
  }

  return parts.map((part, idx) => {
    if (part.startsWith("[") && part.endsWith("]") && part.length > 2) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-flex items-center rounded-tag border-2 border-dashed border-ink bg-sun px-2 py-0.5 align-baseline font-mono text-[0.82em] font-bold tracking-normal text-ink"
        >
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function RewritesSection({
  rewrites,
  domain,
  currentH1,
  currentSubcopy,
  detectedCtas,
}: RewritesSectionProps) {
  const [selectedAngle, setSelectedAngle] =
    useState<NormalizedRewrite["angle"]>("Outcome-Focused");
  const [copied, setCopied] = useState(false);
  const [expandBefore, setExpandBefore] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activeRewrite =
    rewrites.find((r) => r.angle === selectedAngle) ?? rewrites[0];

  async function handleCopyRewrite() {
    if (!activeRewrite) {
      return;
    }
    const text = [
      `Angle: ${activeRewrite.angle}`,
      `Headline: ${activeRewrite.headline}`,
      `Subheadline: ${activeRewrite.subheadline}`,
      `Primary CTA: ${activeRewrite.primaryCta}`,
      activeRewrite.secondaryCta
        ? `Secondary CTA: ${activeRewrite.secondaryCta}`
        : null,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setToastMessage("Rewrite copied");
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 1200);
    } catch {
      setToastMessage("Unable to copy rewrite");
    }
  }

  if (!activeRewrite) {
    return null;
  }

  const displayCurrentH1 =
    (currentH1 ? sanitizeDisplayText(currentH1) : "") ||
    "No H1 found above the fold";
  const displayCurrentSubcopy =
    (currentSubcopy ? sanitizeDisplayText(currentSubcopy) : "") ||
    "No supporting subcopy detected above the fold.";
  const cleanCtas = sanitizeCtaList(detectedCtas);

  const isLongBeforeHeadline = displayCurrentH1.length > 75;
  const beforeSentenceMatch = isLongBeforeHeadline
    ? displayCurrentH1.match(/^(.+?[.!?])(?:\s+([\s\S]+))?$/)
    : null;
  const beforeHeadline = beforeSentenceMatch
    ? (beforeSentenceMatch[1]?.trim() ?? displayCurrentH1)
    : displayCurrentH1;
  const beforeOverflowBody = beforeSentenceMatch
    ? (beforeSentenceMatch[2]?.trim() ?? "")
    : "";
  const showExpandToggle =
    displayCurrentH1.length > 140 || beforeOverflowBody.length > 100;

  return (
    <>
      <section
        id="rewrites"
        aria-label="Hero Copy Rewrites"
        className="scroll-mt-[calc(var(--report-sticky-offset,130px)+12px)] space-y-6"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
              Hero copy rewrites
            </h2>
            <p className="mt-3 max-w-2xl text-[18px] font-medium leading-[1.6] text-ink">
              Three conversion-focused hero alternatives grounded in verified
              page facts.
            </p>
          </div>

          <SegmentedTabs
            tabs={ANGLE_TABS}
            value={selectedAngle}
            onChange={(angle) => {
              setSelectedAngle(angle);
              setCopied(false);
            }}
            ariaLabel="Rewrite angles"
            size="lg"
            className="shadow-none"
          />
        </div>

        {/* Side-by-Side Before & After on Desktop (equal-height balanced grid), Stacked on Mobile */}
        <div
          role="tabpanel"
          className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
        >
          {/* Before: Flat Recessed Paper Card with Ember BEFORE Tag */}
          <Card
            surface="paper"
            data-anim="rewrite-card"
            className="flex h-full flex-col overflow-hidden lg:col-span-5"
          >
            <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper px-6 py-3.5">
              <Tag tone="ember">BEFORE</Tag>
              <span className="font-mono text-[14px] font-bold text-ink">
                {domain}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-6 p-6">
              <div className="space-y-3">
                <h3
                  className={cn(
                    "font-display font-extrabold tracking-[-0.025em] text-ink [overflow-wrap:anywhere]",
                    isLongBeforeHeadline
                      ? "text-xl leading-snug md:text-2xl"
                      : "text-[24px] leading-[1.12] sm:text-[28px]",
                    !expandBefore && isLongBeforeHeadline && "line-clamp-4"
                  )}
                >
                  {beforeHeadline}
                </h3>

                {beforeOverflowBody ? (
                  <p
                    className={cn(
                      "text-[16px] leading-[1.6] text-ink/90 [overflow-wrap:anywhere]",
                      !expandBefore && "line-clamp-4"
                    )}
                  >
                    {beforeOverflowBody}
                  </p>
                ) : null}

                <p className="text-[16px] leading-[1.6] text-ink/85 [overflow-wrap:anywhere]">
                  {displayCurrentSubcopy}
                </p>

                {showExpandToggle ? (
                  <button
                    type="button"
                    onClick={() => setExpandBefore((prev) => !prev)}
                    className="cursor-pointer font-mono text-[12px] font-bold text-ink underline decoration-2 underline-offset-4 hover:text-ember roast-focus-ring"
                  >
                    {expandBefore ? "Show less" : "Show full scraped copy"}
                  </button>
                ) : null}
              </div>

              {cleanCtas.length > 0 ? (
                <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
                  {cleanCtas.slice(0, 4).map((cta, index) => (
                    <span
                      key={`${cta}-${index}`}
                      className="inline-flex min-h-[40px] items-center rounded-control border-2 border-ink bg-card px-3.5 py-1.5 font-sans text-[16px] font-bold text-ink [overflow-wrap:anywhere]"
                    >
                      {cta}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-auto pt-2 font-mono text-[14px] font-bold text-ink">
                  No CTA button labels detected
                </p>
              )}
            </div>
          </Card>

          {/* After: Primary Elevated White Card, Hard Shadow, Mint AFTER Tag, Why Strip + Copy Button */}
          <Card
            key={activeRewrite.angle}
            surface="card"
            data-anim="rewrite-card"
            className="roast-rewrite-enter flex h-full flex-col overflow-hidden lg:col-span-7"
          >
            <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper px-6 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-ink" />
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-ember" />
                  <span className="h-3 w-3 rounded-full border-2 border-ink bg-sun" />
                </div>
                <Tag tone="mint">AFTER</Tag>
              </div>

              <Tag tone="sun">{activeRewrite.angle}</Tag>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-6 p-6">
              <div className="space-y-4">
                <h3 className="font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[28px] [overflow-wrap:anywhere]">
                  {renderWithPlaceholders(activeRewrite.headline)}
                </h3>

                <p className="text-[17px] leading-[1.6] text-ink sm:text-[18px] [overflow-wrap:anywhere]">
                  {renderWithPlaceholders(activeRewrite.subheadline)}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <span className="inline-flex min-h-[44px] items-center rounded-control border-2 border-ink bg-ember px-4 py-2 font-sans text-[16px] font-bold text-ink [overflow-wrap:anywhere]">
                  {activeRewrite.primaryCta}
                </span>
                {activeRewrite.secondaryCta ? (
                  <span className="inline-flex min-h-[44px] items-center rounded-control border-2 border-ink bg-card px-4 py-2 font-sans text-[16px] font-bold text-ink [overflow-wrap:anywhere]">
                    {activeRewrite.secondaryCta}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Why it converts better strip + Copy rewrite button */}
            <div className="flex flex-col justify-between gap-4 border-t-2 border-ink bg-sun px-5 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1">
                <p className="font-sans text-[14px] font-extrabold uppercase tracking-[0.04em] text-ink">
                  Why it converts better
                </p>
                <p className="text-[16px] font-medium leading-[1.55] text-ink [overflow-wrap:anywhere]">
                  {activeRewrite.whyItConvertsBetter}
                </p>
              </div>

              <Button
                variant="secondary"
                size="md"
                onClick={handleCopyRewrite}
                className={cn(
                  "w-full shrink-0 sm:w-auto",
                  copied && "bg-mint hover:bg-mint"
                )}
              >
                {copied ? (
                  <Check
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
                  />
                ) : (
                  <Copy
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
                  />
                )}
                <span>{copied ? "Copied" : "Copy rewrite"}</span>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
