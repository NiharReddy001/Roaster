"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface AccordionProps {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Accordion({
  title,
  meta,
  children,
  className,
}: AccordionProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <div
      className={cn(
        "overflow-hidden rounded-card border-2 border-ink bg-ink text-paper shadow-card",
        className
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left transition-colors duration-150 hover:bg-ink roast-focus-ring"
      >
        <span className="font-display text-[20px] font-bold text-paper">
          {title}
        </span>

        <span className="flex shrink-0 items-center gap-3 font-mono text-[14px] text-sun">
          {meta ? <span>{meta}</span> : null}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-5 w-5 transition-transform duration-150",
              open && "rotate-180"
            )}
          />
        </span>
      </button>

      {open ? (
        <div
          id={contentId}
          className="border-t-2 border-paper/25 bg-ink p-6 font-mono text-[14px] leading-relaxed text-paper"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
