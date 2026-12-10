"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { BandBadge } from "@/components/ui/BandBadge";
import { NumberTicker } from "@/components/ui/number-ticker";
import { cn } from "@/lib/cn";

type SpecimenMode = "before" | "after";

export function SpecimenCard() {
  const [mode, setMode] = useState<SpecimenMode>("before");
  const score = mode === "before" ? 68 : 91;

  return (
    <div className="relative p-2 sm:p-4">
      {/* Subtle dot-matrix canvas behind the floating specimen card */}
      <div
        aria-hidden="true"
        className="stripe-dot-backdrop pointer-events-none absolute inset-0 rounded-2xl [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
      />

      <div className="stripe-surface-floating relative overflow-hidden">
        {/* Browser Chrome + Interactive Before/After Pill Toggle */}
        <div className="flex h-11 items-center justify-between gap-2 border-b border-[#E3E8EE] bg-[#F8FAFC] px-4">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
          </div>

          <span className="truncate rounded-full border border-[#E3E8EE] bg-white px-2.5 py-0.5 font-mono text-[11.5px] text-[#697386]">
            cal.com
          </span>

          <div
            role="tablist"
            aria-label="Specimen comparison mode"
            className="flex items-center gap-0.5 rounded-lg border border-[#E3E8EE] bg-[#F0F4F8] p-0.5"
          >
            {(["before", "after"] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab)}
                  className={cn(
                    "relative cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-semibold capitalize transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#635BFF]",
                    active ? "text-[#0A2540]" : "text-[#697386] hover:text-[#0A2540]"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="specimen-mode-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md bg-white shadow-[0_1px_2px_rgba(50,50,93,0.08)]"
                    />
                  ) : null}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Score Header Strip */}
        <div className="flex items-center justify-between gap-3 border-b border-[#F0F4F8] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#697386]">
              {mode === "before" ? "Live score" : "Projected score"}
            </span>
            <span className="font-mono text-[15px] font-semibold tabular-nums text-[#0A2540]">
              <NumberTicker value={score} />
              <span className="text-[#697386]">/100</span>
            </span>
          </div>
          <BandBadge score={score} />
        </div>

        {/* Crossfade Body */}
        <div className="min-h-[218px] p-5 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            {mode === "before" ? (
              <motion.div
                key="specimen-before"
                initial={{ opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0, transform: "translateY(-4px)" }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-4"
              >
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#697386]">
                    EXTRACTED HERO
                  </p>
                  <h3 className="mt-2 text-[20px] font-bold leading-[1.25] tracking-[-0.02em] text-[#0A2540]">
                    “Scheduling infrastructure for everyone.”
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#425466]">
                    Meet Cal.com, the event-juggling scheduler for teams, developers,
                    and enterprises.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center rounded-md border border-[#F59E0B]/30 bg-[#FEF6E7] px-2.5 py-1 text-[12px] font-medium text-[#92400E]">
                    Weak: Audience unclear
                  </span>
                  <span className="inline-flex items-center rounded-md border border-[#E5484D]/25 bg-[#FEECEC] px-2.5 py-1 text-[12px] font-medium text-[#B42318]">
                    Generic CTA: “Get started”
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="specimen-after"
                initial={{ opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0, transform: "translateY(-4px)" }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-4"
              >
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#635BFF]">
                    PROPOSED DEVELOPER-DIRECT REWRITE
                  </p>
                  <h3 className="mt-2 text-[20px] font-bold leading-[1.25] tracking-[-0.02em] text-[#0A2540]">
                    Open-source scheduling API you can embed or self-host
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#425466]">
                    Sync Google Calendar, Outlook, Zoom, and Stripe payments with full
                    API control—free for individuals.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span className="inline-flex h-9 items-center rounded-lg bg-[#635BFF] px-3.5 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(10,37,64,0.12)]">
                    Claim your free link
                  </span>
                  <span className="inline-flex h-9 items-center rounded-lg border border-[#E3E8EE] bg-white px-3.5 text-[13px] font-medium text-[#0A2540]">
                    Book a demo
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Link */}
        <div className="flex items-center justify-between border-t border-[#E3E8EE] bg-[#F8FAFC] px-5 py-3">
          <span className="text-[12.5px] text-[#697386]">
            4 pillars scored · 3 rewrites
          </span>
          <Link
            href="/r/cal-com-preset"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#635BFF] transition-colors duration-150 hover:text-[#5248E5] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
          >
            <span>Inspect full Cal.com report</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
