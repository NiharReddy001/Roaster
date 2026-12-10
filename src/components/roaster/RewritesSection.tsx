"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { SegmentedTabs, type TabOption } from "@/components/ui/SegmentedTabs";
import { Toast } from "@/components/ui/Toast";
import type { NormalizedRewrite } from "@/lib/roast";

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

function getClampedHeadlineClass(text: string): string {
  const len = text.trim().length;
  if (len > 90) {
    return "text-base font-semibold leading-[1.4] tracking-[-0.015em]";
  }
  if (len >= 50) {
    return "text-lg font-semibold leading-[1.35] tracking-[-0.02em]";
  }
  return "text-xl font-semibold leading-[1.3] tracking-[-0.02em]";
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
          className="mx-0.5 inline-flex items-center rounded border border-dashed border-[#CBD5E1] bg-[#F6F9FC] px-1.5 py-0.5 align-baseline font-mono text-[0.82em] font-normal tracking-normal text-[#425466]"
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
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setToastMessage("Unable to copy rewrite");
    }
  }

  if (!activeRewrite) {
    return null;
  }

  const displayCurrentH1 = currentH1?.trim() || "No H1 found above the fold";
  const displayCurrentSubcopy =
    currentSubcopy?.trim() || "No supporting subcopy detected above the fold.";

  return (
    <>
      <section
        id="rewrites"
        aria-label="Hero Copy Rewrites"
        className="stripe-surface scroll-mt-24 p-6 sm:p-7"
      >
        <div className="flex flex-col gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#0A2540]">
              Hero Copy Rewrites
            </h2>
            <p className="text-[14px] text-[#697386]">
              Three conversion-focused hero alternatives grounded in verified page facts.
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
          />
        </div>

        <div role="tabpanel" className="mt-5 grid grid-cols-1 gap-5">
          {/* Current Hero (Before) */}
          <div className="rounded-lg border border-[#E3E8EE] bg-[#F8FAFC] p-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#697386]">
              CURRENT ABOVE-THE-FOLD
            </p>

            <h3
              className={`mt-2.5 text-[#0A2540] [overflow-wrap:anywhere] ${getClampedHeadlineClass(
                displayCurrentH1
              )}`}
            >
              {displayCurrentH1}
            </h3>

            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#425466] [overflow-wrap:anywhere]">
              {displayCurrentSubcopy}
            </p>

            {detectedCtas.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {detectedCtas.slice(0, 4).map((cta) => (
                  <span
                    key={cta}
                    className="inline-flex items-center rounded-md border border-[#E3E8EE] bg-white px-2.5 py-1 text-[12px] font-medium text-[#425466] [overflow-wrap:anywhere]"
                  >
                    {cta}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 font-mono text-[12px] text-[#697386]">
                No CTA button labels detected
              </p>
            )}
          </div>

          {/* Proposed Rewrite (After) with AnimatePresence Crossfade */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRewrite.angle}
              initial={{ opacity: 0, transform: "translateY(6px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transform: "translateY(-4px)" }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="stripe-surface-floating overflow-hidden"
            >
              <div className="flex h-10 items-center justify-between gap-2 border-b border-[#E3E8EE] bg-[#F8FAFC] px-4">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                </div>

                <span className="truncate rounded-full border border-[#E3E8EE] bg-white px-2.5 py-0.5 font-mono text-[11.5px] text-[#697386]">
                  {domain}
                </span>

                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#635BFF]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#5248E5]">
                  Proposed · {activeRewrite.angle}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[#F0F4F8] px-6 py-2.5 text-[12px] text-[#697386]">
                <span className="inline-flex items-center gap-2 font-medium text-[#0A2540]">
                  <span
                    className="h-2 w-2 rounded-full bg-[#635BFF]"
                    aria-hidden="true"
                  />
                  <span>{domain}</span>
                </span>
                <span className="hidden items-center gap-4 sm:flex" aria-hidden="true">
                  <span>Product</span>
                  <span>Docs</span>
                  <span>Pricing</span>
                </span>
              </div>

              <div className="px-6 py-7">
                <h3 className="text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-[#0A2540] sm:text-[26px] [overflow-wrap:anywhere]">
                  {renderWithPlaceholders(activeRewrite.headline)}
                </h3>

                <p className="mt-3 text-[15px] leading-[1.65] text-[#425466] [overflow-wrap:anywhere]">
                  {renderWithPlaceholders(activeRewrite.subheadline)}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-10 items-center rounded-lg bg-[#635BFF] px-4 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(10,37,64,0.12)] [overflow-wrap:anywhere]">
                    {activeRewrite.primaryCta}
                  </span>
                  {activeRewrite.secondaryCta ? (
                    <span className="inline-flex h-10 items-center rounded-lg border border-[#E3E8EE] bg-white px-4 text-[14px] font-medium text-[#0A2540] [overflow-wrap:anywhere]">
                      {activeRewrite.secondaryCta}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-[#E3E8EE] bg-[#F6F9FC] px-5 py-3.5 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#697386]">
                    Why it converts better
                  </p>
                  <p className="text-[13.5px] leading-[1.5] text-[#425466] [overflow-wrap:anywhere]">
                    {activeRewrite.whyItConvertsBetter}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleCopyRewrite}
                  className="h-9 shrink-0 self-start px-3.5 text-[13px] sm:self-center"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, transform: "scale(0.85)" }}
                        animate={{ opacity: 1, transform: "scale(1)" }}
                        exit={{ opacity: 0, transform: "scale(0.85)" }}
                        transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                        className="inline-flex items-center"
                      >
                        <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#15B77E]" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ opacity: 0, transform: "scale(0.85)" }}
                        animate={{ opacity: 1, transform: "scale(1)" }}
                        exit={{ opacity: 0, transform: "scale(0.85)" }}
                        transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                        className="inline-flex items-center"
                      >
                        <Copy aria-hidden="true" className="h-3.5 w-3.5 text-[#697386]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span>{copied ? "Copied" : "Copy rewrite"}</span>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
