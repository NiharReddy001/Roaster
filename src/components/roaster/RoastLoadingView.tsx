"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LatticeLoader } from "@/components/ui/LatticeLoader";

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

  return (
    <section
      aria-label="Audit in progress"
      className="mx-auto w-full max-w-[760px] px-6 pt-10 pb-16"
    >
      <div className="stripe-surface-floating overflow-hidden">
        {/* Top Inspection Header with Domain, Timer, and Cancel */}
        <div className="flex h-12 items-center justify-between gap-3 border-b border-[#E3E8EE] bg-white px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            </div>
            <span className="max-w-[240px] truncate rounded-full border border-[#E3E8EE] bg-[#F8FAFC] px-3 py-0.5 font-mono text-[12px] text-[#0A2540]">
              {domain}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-[12px] tabular-nums text-[#697386]">
              {formattedElapsed}
            </span>
            <Button
              variant="secondary"
              size="md"
              onClick={onCancel}
              className="h-8 gap-1.5 px-3 text-[12.5px]"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5 text-[#697386]" />
              <span>Cancel</span>
            </Button>
          </div>
        </div>

        {/* Architectural Wireframe Viewport with Laser Sweep */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#E3E8EE] bg-[#F6F9FC]">
          <div
            aria-hidden="true"
            className="flex h-full flex-col justify-between p-6 sm:p-8"
          >
            <div className="animate-pulse-soft flex items-center justify-between border-b border-[#E3E8EE] pb-3.5">
              <div className="h-3 w-20 rounded-full bg-[#CBD5E1]" />
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-12 rounded-full bg-[#E3E8EE]" />
                <div className="h-2.5 w-12 rounded-full bg-[#E3E8EE]" />
                <div className="h-2.5 w-12 rounded-full bg-[#E3E8EE]" />
              </div>
            </div>

            <div className="my-auto space-y-4 py-2">
              <div className="animate-pulse-soft h-9 w-2/3 rounded-lg border border-[#E3E8EE] bg-white" />
              <div className="animate-pulse-soft space-y-2">
                <div className="h-3.5 w-4/5 rounded bg-[#E3E8EE]" />
                <div className="h-3.5 w-3/5 rounded bg-[#E3E8EE]" />
              </div>
              <div className="animate-pulse-soft flex items-center gap-3 pt-1">
                <div className="h-9 w-32 rounded-lg bg-[#635BFF]/20" />
                <div className="h-9 w-32 rounded-lg border border-[#E3E8EE] bg-white" />
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0"
          >
            <div className="h-10 w-full bg-gradient-to-b from-transparent to-[#635BFF]/16" />
            <div className="h-0.5 w-full bg-[#635BFF]" />
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#F0F4F8] pb-4">
            <LatticeLoader
              status={activeStep >= LOADING_STEPS.length ? "done" : "working"}
              label={
                LOADING_STEPS[Math.min(activeStep, LOADING_STEPS.length - 1)]
              }
              doneLabel="Done in"
              errorLabel="Failed after"
              pattern="orbit"
              grid={3}
              shape="round"
              color="#635BFF"
              doneColor="#15B77E"
              errorColor="#E5484D"
              cellSize={6}
              gap={2}
              fontSize={14}
              step={90}
              idleOpacity={0.18}
              glow={false}
              glowColor=""
              showTimer={false}
            />
            <span className="shrink-0 font-mono text-[12px] uppercase tracking-[0.08em] text-[#697386]">
              Step {Math.min(activeStep + 1, LOADING_STEPS.length)}/
              {LOADING_STEPS.length}
            </span>
          </div>

          <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LOADING_STEPS.map((label, index) => {
              const isDone = index < activeStep;
              const isActive = index === activeStep;
              return (
                <li
                  key={label}
                  className="flex items-center gap-2.5 rounded-lg border border-[#F0F4F8] bg-[#F8FAFC] px-3 py-2 text-[13px]"
                >
                  <span className="flex w-4 shrink-0 items-center justify-center">
                    {isDone ? (
                      <Check
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-[#15B77E]"
                      />
                    ) : isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#635BFF]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#CBD5E1]"
                      />
                    )}
                  </span>
                  <span
                    className={
                      isActive
                        ? "font-semibold text-[#0A2540]"
                        : isDone
                          ? "text-[#425466]"
                          : "text-[#697386]"
                    }
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
