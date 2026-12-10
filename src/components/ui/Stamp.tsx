import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getDoneness } from "./doneness";

interface StampProps {
  score?: number;
  label?: ReactNode;
  variant?: "solid" | "outline";
  rotate?: "none" | "6deg" | "-4deg" | "-6deg";
  size?: "sm" | "md" | "lg";
  withAnimHook?: boolean;
  className?: string;
}

const ROTATE_CLASSES: Record<NonNullable<StampProps["rotate"]>, string> = {
  none: "",
  "6deg": "rotate-[6deg]",
  "-4deg": "-rotate-[4deg]",
  "-6deg": "-rotate-[6deg]",
};

const SIZE_CLASSES: Record<NonNullable<StampProps["size"]>, string> = {
  sm: "px-2.5 py-1 text-[13px]",
  md: "px-3.5 py-1.5 text-[16px]",
  lg: "px-5 py-2 text-[22px] sm:text-[26px]",
};

export function Stamp({
  score = 55,
  label,
  variant = "solid",
  rotate = "none",
  size = "md",
  withAnimHook = false,
  className,
}: StampProps) {
  const doneness = getDoneness(score);

  return (
    <span
      data-anim={withAnimHook ? "verdict-stamp" : undefined}
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap rounded-tag font-display font-extrabold uppercase leading-none tracking-[0.04em] shadow-button",
        variant === "outline"
          ? cn("border-[3px] bg-card text-ink", doneness.outlineBorderClass)
          : cn("border-2", doneness.solidClass),
        ROTATE_CLASSES[rotate],
        SIZE_CLASSES[size],
        className
      )}
    >
      {label ?? doneness.label}
    </span>
  );
}
