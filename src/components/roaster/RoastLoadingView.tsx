"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

const LOADING_STEPS = [
  "1. Validating URL",
  "2. Scraping above-the-fold",
  "3. Scoring 4 pillars",
  "4. Drafting rewrites",
] as const;

interface RoastLoadingViewProps {
  domain: string;
  activeStep: number;
  onCancel: () => void;
}

export function RoastLoadingView({
  domain,
  activeStep,
  onCancel,
}: RoastLoadingViewProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    startTimeRef.current = performance.now();
    const timer = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsedMs(performance.now() - startTimeRef.current);
      }
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const formattedElapsed = `${(elapsedMs / 1000).toFixed(1)}s`;
  const currentStepNumber = Math.min(activeStep + 1, LOADING_STEPS.length);
  const currentStepLabel =
    LOADING_STEPS[Math.min(activeStep, LOADING_STEPS.length - 1)];

  return (
    <section
      aria-label="Audit in progress"
      className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-[820px] items-center justify-center px-4 py-6 sm:px-6"
    >
      <Card surface="card" className="w-full overflow-hidden">
        {/* Top Inspection Bar: Domain, Mono Timer, Ghost Cancel Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-paper px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
              <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ink" />
              <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ember" />
              <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-sun" />
            </div>
            <span className="max-w-[220px] truncate rounded-tag border-2 border-ink bg-card px-2.5 py-1 font-mono text-[14px] font-bold text-ink sm:max-w-[320px]">
              {domain}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="font-mono text-[14px] font-bold tabular-nums text-ink">
              {formattedElapsed}
            </span>
            <Button
              variant="ghost"
              size="md"
              onClick={onCancel}
              className="min-h-[44px] px-3 text-[15px]"
            >
              <X aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
              <span>Cancel</span>
            </Button>
          </div>
        </div>

        {/* Wireframe Viewport with Warm Skeletons & 4px Ember Scan Line */}
        <div className="relative h-[200px] w-full overflow-hidden border-b-2 border-ink bg-card sm:h-[224px]">
          <div
            aria-hidden="true"
            className="flex h-full flex-col justify-between p-4 sm:p-5"
          >
            <div className="flex items-center justify-between border-b-2 border-dashed border-ink/30 pb-2.5">
              <div className="h-3.5 w-24 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
              <div className="flex items-center gap-3">
                <div className="h-3 w-14 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-3 w-14 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="hidden h-3 w-14 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton sm:block" />
              </div>
            </div>

            <div className="my-auto space-y-3 py-1">
              <div className="h-9 w-3/4 rounded-control border-2 border-dashed border-ink/30 bg-skeleton sm:h-10" />
              <div className="space-y-2">
                <div className="h-3.5 w-4/5 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-3.5 w-3/5 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <div className="h-10 w-36 rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-10 w-32 rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
              </div>
            </div>
          </div>

          {/* Broiler heat-bed shimmer along the bottom edge (CSS-only, reduced-motion safe) */}
          <div
            aria-hidden="true"
            data-anim="roast-heat-bed"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-heat-raw-bg/35 via-heat-medium-bg/15 to-transparent"
          />

          {/* 4px Ember Scan Line */}
          <div
            aria-hidden="true"
            data-anim="scan-line"
            className="pointer-events-none absolute inset-x-0 top-[44%] h-1 w-full bg-ember"
          />
        </div>

        {/* Step Readout + 4 Rectangular Step Tiles */}
        <div className="p-4 sm:p-5">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-ink pb-3.5"
          >
            <div>
              <p className="font-display text-[32px] font-extrabold leading-none tracking-[-0.035em] text-ink sm:text-[38px]">
                STEP {currentStepNumber}/{LOADING_STEPS.length}
              </p>
              <p className="mt-1.5 font-sans text-[16px] font-bold text-ink">
                {currentStepLabel}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-tag border-2 border-ink bg-sun px-3 py-1 font-mono text-[14px] font-bold text-ink">
              <span
                aria-hidden="true"
                data-anim="roast-burner-dot"
                className="h-2.5 w-2.5 rounded-full border border-ink bg-heat-raw-bg"
              />
              <span>LIVE AUDIT</span>
            </span>
          </div>

          <ol className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {LOADING_STEPS.map((label, index) => {
              const isDone = index < activeStep;
              const isActive = index === activeStep;

              return (
                <li
                  key={label}
                  data-anim="step-tile"
                  data-state={isDone ? "done" : isActive ? "active" : "pending"}
                  className={cn(
                    "flex min-h-[46px] items-center gap-3 rounded-control px-3.5 py-2.5 font-sans text-[16px] font-bold",
                    isDone &&
                      "border-2 border-ink bg-mint text-ink",
                    isActive &&
                      "border-2 border-ink bg-sun text-ink shadow-none ring-2 ring-heat-raw-bg/40",
                    !isDone &&
                      !isActive &&
                      "border-2 border-dashed border-ink/40 bg-paper text-ink"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-tag border-2",
                      isDone
                        ? "border-ink bg-card text-ink"
                        : isActive
                          ? "border-ink bg-ink text-sun"
                          : "border-dashed border-ink/40 bg-card text-ink/50"
                    )}
                  >
                    {isDone ? (
                      <Check className="h-4 w-4 stroke-[3]" />
                    ) : (
                      <span className="font-mono text-[13px] font-bold">
                        {index + 1}
                      </span>
                    )}
                  </span>
                  <span>{label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </Card>
    </section>
  );
}
