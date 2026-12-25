"use client";

import { motion } from "motion/react";
import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { MECHANICAL_SPRING } from "@/lib/motion";

export interface TabOption<T extends string = string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  tabs: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "lg";
  layoutId?: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  size = "lg",
  layoutId,
  className,
}: SegmentedTabsProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      if (targetTab) {
        onChange(targetTab.value);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full max-w-full flex-wrap items-center gap-1.5 rounded-control border-2 border-ink bg-paper p-1.5 shadow-button sm:w-fit sm:flex-nowrap",
        className
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "relative isolate flex-1 cursor-pointer whitespace-nowrap rounded-tag border-2 font-sans font-bold transition-[transform,color,background-color,border-color] duration-150 ease-out active:translate-x-[1px] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:flex-initial",
              size === "lg"
                ? "min-h-[48px] px-4 text-[16px]"
                : "min-h-[36px] px-3 text-[14px]",
              isActive
                ? layoutId
                  ? "border-transparent bg-transparent text-paper"
                  : "border-ink bg-ink text-paper shadow-[2px_2px_0_0_#15110e]"
                : "border-transparent bg-transparent text-ink hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-ink/40 hover:bg-sun"
            )}
          >
            {isActive && layoutId ? (
              <motion.span
                layoutId={layoutId}
                transition={MECHANICAL_SPRING}
                aria-hidden="true"
                className="absolute inset-0 z-0 rounded-tag border-2 border-ink bg-ink shadow-[2px_2px_0_0_#15110e]"
              />
            ) : null}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
