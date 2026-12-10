"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export type InteractiveHoverVariant = "primary" | "secondary";
export type InteractiveHoverSize = "sm" | "md" | "lg";

interface SharedProps {
  children: ReactNode;
  hoverIcon?: ReactNode;
  variant?: InteractiveHoverVariant;
  size?: InteractiveHoverSize;
  className?: string;
}

const VARIANT_CLASSES: Record<InteractiveHoverVariant, string> = {
  primary:
    "bg-[#635BFF] text-white border border-transparent shadow-[0_1px_2px_rgba(10,37,64,0.12)] hover:bg-[#5248E5] hover:-translate-y-px hover:shadow-[0_4px_12px_rgba(99,91,255,0.28)] active:translate-y-0 active:scale-[0.98]",
  secondary:
    "bg-white border border-[#E3E8EE] text-[#0A2540] shadow-[0_1px_2px_rgba(50,50,93,0.06)] hover:border-[#CBD5E1] hover:bg-[#F7FAFC] active:scale-[0.98]",
};

const SIZE_CLASSES: Record<InteractiveHoverSize, string> = {
  sm: "min-h-[40px] md:min-h-0 md:h-9 px-3.5 rounded-lg text-[13px] font-medium",
  md: "h-10 px-4 rounded-lg text-[14px] font-semibold",
  lg: "h-11 px-5 rounded-lg text-[15px] font-semibold",
};

function getBaseClassName(
  variant: InteractiveHoverVariant,
  size: InteractiveHoverSize,
  className?: string
): string {
  return cn(
    "group relative inline-flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap font-sans transition-[background-color,border-color,color,transform,box-shadow,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

function InteractiveContent({
  children,
  hoverIcon,
  variant,
  hasAriaLabel,
}: {
  children: ReactNode;
  hoverIcon?: ReactNode;
  variant: InteractiveHoverVariant;
  hasAriaLabel: boolean;
}) {
  return (
    <>
      {hasAriaLabel ? null : <span className="sr-only">{children}</span>}

      <span aria-hidden="true" className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.4] group-hover:opacity-0 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:opacity-100",
            variant === "primary" ? "bg-white/90" : "bg-[#635BFF]"
          )}
        />
        <span className="inline-flex items-center gap-2 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-8 group-hover:opacity-0 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:opacity-100">
          {children}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex -translate-x-6 items-center justify-center gap-1.5 opacity-0 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:hidden"
      >
        <span>{children}</span>
        {hoverIcon ?? <ArrowRight className="h-3.5 w-3.5 shrink-0" />}
      </span>
    </>
  );
}

type InteractiveHoverButtonProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof SharedProps>;

export function InteractiveHoverButton({
  children,
  hoverIcon,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  "aria-label": ariaLabel,
  ...props
}: InteractiveHoverButtonProps) {
  const resolvedAriaLabel =
    ariaLabel ?? (typeof children === "string" ? children : undefined);

  return (
    <button
      type={type}
      aria-label={resolvedAriaLabel}
      className={getBaseClassName(variant, size, className)}
      {...props}
    >
      <InteractiveContent
        hoverIcon={hoverIcon}
        variant={variant}
        hasAriaLabel={Boolean(resolvedAriaLabel)}
      >
        {children}
      </InteractiveContent>
    </button>
  );
}

type InteractiveHoverLinkProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof SharedProps> & {
    href: string;
  };

export function InteractiveHoverLink({
  children,
  hoverIcon,
  variant = "primary",
  size = "md",
  className,
  href,
  "aria-label": ariaLabel,
  ...props
}: InteractiveHoverLinkProps) {
  const resolvedAriaLabel =
    ariaLabel ?? (typeof children === "string" ? children : undefined);

  return (
    <Link
      href={href}
      aria-label={resolvedAriaLabel}
      className={getBaseClassName(variant, size, className)}
      {...props}
    >
      <InteractiveContent
        hoverIcon={hoverIcon}
        variant={variant}
        hasAriaLabel={Boolean(resolvedAriaLabel)}
      >
        {children}
      </InteractiveContent>
    </Link>
  );
}
