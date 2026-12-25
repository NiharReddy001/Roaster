"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SMOOTH_REVEAL_EASE } from "@/lib/motion";

interface ExtractedDataAccordionProps {
  ctasCount: number;
  navCount: number;
  children: ReactNode;
}

export function ExtractedDataAccordion({
  ctasCount,
  navCount,
  children,
}: ExtractedDataAccordionProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <div className="rounded-card shadow-[var(--shadow-tier-primary)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex min-h-[64px] w-full cursor-pointer flex-wrap items-center justify-between gap-4 border-2 border-black bg-[#FAF5EB] px-6 py-4 text-left text-ink select-none transition-colors duration-150 ease-out hover:bg-tint/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black",
          open ? "rounded-t-card rounded-b-none" : "rounded-card"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-[2px] border border-ink bg-ember" />
            <span className="h-3 w-3 rounded-[2px] border border-ink bg-sun" />
            <span className="h-3 w-3 rounded-[2px] border border-ink bg-mint" />
          </div>
          <span className="font-display text-[20px] font-extrabold text-ink sm:text-[22px]">
            Inspect extracted data &amp; methodology
          </span>
        </div>

        <span className="flex shrink-0 items-center gap-3 font-mono text-[13px] font-bold text-ink">
          <span className="rounded-tag border border-black bg-white px-2.5 py-0.5 tabular-nums">
            {ctasCount} CTAs · {navCount} nav links
          </span>
          <motion.span
            aria-hidden="true"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.25, ease: SMOOTH_REVEAL_EASE }}
            className="inline-flex h-6 w-6 items-center justify-center text-[20px] leading-none text-ink"
          >
            ▾
          </motion.span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={contentId}
            key="extracted-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: SMOOTH_REVEAL_EASE }}
            className="overflow-hidden rounded-b-card"
          >
            <div className="space-y-8 rounded-b-card border-2 border-t-0 border-black bg-[#FAF5EB] p-6 text-ink sm:p-8">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
