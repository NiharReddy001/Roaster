import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface StampProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "ember" | "mint" | "sun" | "outline-ember";
  rotate?: "none" | "6deg" | "-4deg" | "-6deg";
  size?: "sm" | "md";
}

const TONE_CLASSES: Record<NonNullable<StampProps["tone"]>, string> = {
  ember: "border-2 border-ink bg-ember text-ink",
  mint: "border-2 border-ink bg-mint text-ink",
  sun: "border-2 border-ink bg-sun text-ink",
  "outline-ember": "border-[3px] border-ember bg-card text-ink",
};

const ROTATE_CLASSES: Record<NonNullable<StampProps["rotate"]>, string> = {
  none: "",
  "6deg": "rotate-[6deg]",
  "-4deg": "-rotate-[4deg]",
  "-6deg": "-rotate-[6deg]",
};

const SIZE_CLASSES: Record<NonNullable<StampProps["size"]>, string> = {
  sm: "px-2.5 py-1 text-[13px]",
  md: "px-3.5 py-1.5 text-[14px]",
};

export function Stamp({
  tone = "outline-ember",
  rotate = "none",
  size = "md",
  className,
  children,
  ...props
}: StampProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap rounded-tag font-display font-extrabold uppercase leading-none tracking-[0.04em] shadow-button",
        TONE_CLASSES[tone],
        ROTATE_CLASSES[rotate],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
