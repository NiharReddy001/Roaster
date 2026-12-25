"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedTabs, type TabOption } from "@/components/ui/SegmentedTabs";
import { Tag } from "@/components/ui/Tag";
import { Toast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { SMOOTH_REVEAL_EASE } from "@/lib/motion";
import type { NormalizedRewrite } from "@/lib/roast";
import { sanitizeCtaList, sanitizeDisplayText } from "@/lib/sanitizeDisplayText";

const ANGLE_TABS: readonly TabOption<NormalizedRewrite["angle"]>[] = [
  { value: "Outcome-Focused", label: "Outcome-Focused" },
  { value: "Developer-Direct", label: "Developer-Direct" },
  { value: "Pain-Point Driven", label: "Pain-Point Driven" },
];

const ANGLE_DELTA_CHIPS: Readonly<
  Record<NormalizedRewrite["angle"], readonly string[]>
> = {
  "Outcome-Focused": ["+Clarity", "Outcome first", "Lower friction"],
  "Developer-Direct": ["+Specificity", "Stack first", "Clear CTA"],
  "Pain-Point Driven": ["+Urgency", "Concrete proof", "Lower friction"],
};

interface RewritesSectionProps {
  rewrites: NormalizedRewrite[];
  domain: string;
  currentH1: string | null;
  currentSubcopy: string | null;
  detectedCtas: string[];
  whyItLeaks?: string | null;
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

function MiniBrowserChrome({ domain }: { domain: string }) {
  return (
    <div className="flex h-8 items-center gap-2 border-b-2 border-ink bg-ink px-3.5 text-[#E4E4E7]">
      <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-ember" />
        <span className="h-2.5 w-2.5 rounded-full bg-sun" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint" />
      </div>
      <span className="ml-1 truncate rounded-[3px] bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold tracking-normal text-[#E4E4E7]">
        {domain}
      </span>
    </div>
  );
}

export function RewritesSection({
  rewrites,
  domain,
  currentH1,
  currentSubcopy,
  detectedCtas,
  whyItLeaks,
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
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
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
  const deltaChips =
    ANGLE_DELTA_CHIPS[activeRewrite.angle] ??
    ANGLE_DELTA_CHIPS["Outcome-Focused"];
  const leakSummary =
    (whyItLeaks ? sanitizeDisplayText(whyItLeaks) : "") ||
    "Vague hero positioning and generic button copy leave first-time visitors guessing what happens next.";

  return (
    <>
      <section
        id="rewrites"
        aria-label="Hero Copy Rewrites"
        className="scroll-mt-[calc(var(--report-sticky-offset,130px)+28px)] space-y-6"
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
            layoutId="rewrite-angle-tab"
            className="shadow-none"
          />
        </div>

        {/* Side-by-Side Before & After on Desktop (equal-height balanced grid), Stacked on Mobile */}
        <div
          role="tabpanel"
          className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
        >
          {/* Before: Browser Chrome + Top-Pinned Copy + WHY IT LEAKS SIGNUPS Strip */}
          <Card
            surface="paper"
            data-anim="rewrite-card"
            className="flex h-full flex-col overflow-hidden lg:col-span-5"
          >
            <MiniBrowserChrome domain={domain} />

            <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper px-5 py-2.5">
              <Tag tone="ember">BEFORE</Tag>
              <span className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink/70">
                Live copy
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-start gap-5 p-6">
              <div className="space-y-3">
                <h3
                  className={cn(
                    "min-h-[4.5rem] font-display font-extrabold tracking-[-0.025em] text-ink [overflow-wrap:anywhere]",
                    isLongBeforeHeadline
                      ? "text-xl leading-snug md:text-2xl"
                      : "text-[24px] leading-[1.12] sm:text-[26px]",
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
                    className="cursor-pointer font-mono text-[12px] font-bold text-ink underline decoration-2 underline-offset-4 hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                  >
                    {expandBefore ? "Show less" : "Show full scraped copy"}
                  </button>
                ) : null}
              </div>

              {cleanCtas.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {cleanCtas.slice(0, 4).map((cta, index) => (
                    <span
                      key={`${cta}-${index}`}
                      className="inline-flex min-h-[42px] items-center rounded-control border-2 border-ink bg-card px-3.5 py-1.5 font-sans text-[15px] font-bold text-ink [overflow-wrap:anywhere]"
                    >
                      {cta}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="pt-1 font-mono text-[14px] font-bold text-ink">
                  No CTA button labels detected
                </p>
              )}
            </div>

            {/* Matching bottom callout strip balancing AFTER's yellow box */}
            <div className="mt-auto border-t-2 border-ink bg-[#FEF2F2] px-5 py-4">
              <div className="space-y-1 border-l-4 border-[#DC2626] pl-3">
                <p className="font-sans text-[13px] font-extrabold uppercase tracking-[0.04em] text-[#991B1B]">
                  Why it leaks signups
                </p>
                <p className="text-[15px] font-medium leading-[1.5] text-ink [overflow-wrap:anywhere]">
                  {leakSummary}
                </p>
              </div>
            </div>
          </Card>

          {/* After: Browser Chrome + Delta Chips + Top-Pinned Copy + WHY IT CONVERTS BETTER Strip */}
          <Card
            surface="card"
            data-anim="rewrite-card"
            className="flex h-full flex-col overflow-hidden lg:col-span-7"
          >
            <MiniBrowserChrome domain={domain} />

            <div className="flex min-h-[54px] items-center justify-between gap-3 border-b-2 border-ink bg-paper px-5 py-2.5">
              <Tag tone="mint">AFTER</Tag>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeRewrite.angle}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: SMOOTH_REVEAL_EASE }}
                >
                  <Tag tone="sun">{activeRewrite.angle}</Tag>
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeRewrite.angle}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: SMOOTH_REVEAL_EASE }}
                className="flex flex-1 flex-col"
              >
                <div className="flex flex-1 flex-col justify-start gap-5 p-6">
                  <div className="space-y-3">
                    <h3 className="min-h-[4.5rem] font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[28px] [overflow-wrap:anywhere]">
                      {renderWithPlaceholders(activeRewrite.headline)}
                    </h3>

                    <p className="text-[17px] leading-[1.6] text-ink sm:text-[18px] [overflow-wrap:anywhere]">
                      {renderWithPlaceholders(activeRewrite.subheadline)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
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

                {/* Compact delta chips meta strip above Why it converts better */}
                <div className="mt-auto border-t-2 border-ink/15 bg-card px-5 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {deltaChips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center rounded-[4px] border border-ink bg-paper px-2 py-0.5 font-mono text-[11px] font-bold text-ink"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Why it converts better strip + Copy rewrite button */}
                <div className="flex flex-col justify-between gap-4 border-t-2 border-ink bg-sun px-5 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-1">
                    <p className="font-sans text-[13px] font-extrabold uppercase tracking-[0.04em] text-ink">
                      Why it converts better
                    </p>
                    <p className="text-[15px] font-medium leading-[1.5] text-ink [overflow-wrap:anywhere]">
                      {activeRewrite.whyItConvertsBetter}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    size="md"
                    onClick={handleCopyRewrite}
                    className={cn(
                      "w-full shrink-0 gap-2 tracking-normal sm:w-auto",
                      copied && "bg-mint text-ink hover:bg-mint"
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copied ? "copied" : "copy"}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.16, ease: SMOOTH_REVEAL_EASE }}
                        className="inline-flex items-center gap-2"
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
                        <span className="whitespace-nowrap">
                          {copied ? "Copied ✓" : "Copy rewrite"}
                        </span>
                      </motion.span>
                    </AnimatePresence>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </Card>
        </div>
      </section>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
