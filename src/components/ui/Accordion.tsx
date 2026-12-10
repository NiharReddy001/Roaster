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
    <div className={cn("stripe-card overflow-hidden", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 px-6 text-left transition-colors duration-150 hover:bg-[#F7FAFC] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
      >
        <span className="font-sans text-[15px] font-semibold text-[#0A2540]">
          {title}
        </span>

        <span className="flex shrink-0 items-center gap-3 font-mono text-[12.5px] text-[#697386]">
          {meta ? <span>{meta}</span> : null}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4 transition-transform duration-150",
              open && "rotate-180"
            )}
          />
        </span>
      </button>

      {open ? (
        <div
          id={contentId}
          className="border-t border-[#E3E8EE] bg-white p-6 text-[13.5px] leading-relaxed text-[#425466]"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
