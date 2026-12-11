import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "sun" | "ink" | "ghost";
export type ButtonSize = "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/* Hierarchy rule: only primary CTA carries heavy border + offset shadow */
const PRIMARY_PRESS_CLASSES =
  "border-2 border-ink shadow-[var(--shadow-tier-cta)] transition-transform duration-100 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[6px_6px_0_0_#15110e] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-[var(--shadow-tier-cta)]";

const FLAT_BUTTON_CLASSES =
  "border-2 border-ink shadow-none transition-colors duration-100 active:translate-y-[1px] disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-y-0";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: cn("bg-ember text-ink hover:bg-heat-raw-bg", PRIMARY_PRESS_CLASSES),
  secondary: cn("bg-card text-ink hover:bg-tint", FLAT_BUTTON_CLASSES),
  sun: cn("bg-sun text-ink hover:bg-tint", FLAT_BUTTON_CLASSES),
  ink: cn("bg-ink text-paper hover:bg-ink/90", FLAT_BUTTON_CLASSES),
  ghost:
    "bg-transparent text-ink border-2 border-transparent shadow-none transition-colors duration-100 hover:bg-tint/70 hover:border-ink/20 active:translate-y-[1px] disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-y-0",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[48px] sm:min-h-[44px] px-4 rounded-control text-[16px] font-bold",
  lg: "min-h-[48px] px-5 rounded-control text-[17px] font-bold",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans tracking-[-0.01em] roast-focus-ring",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
