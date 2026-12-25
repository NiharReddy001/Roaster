import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "sun" | "ink" | "ghost";
export type ButtonSize = "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/* Unified tactile neo-brutalist physics across buttons */
const PRIMARY_PRESS_CLASSES =
  "border-2 border-ink shadow-[var(--shadow-tier-cta)] transition-[transform,box-shadow,background-color,color,border-color] duration-150 ease-out hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0_0_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-[var(--shadow-tier-cta)] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0";

const FLAT_BUTTON_CLASSES =
  "border-2 border-ink shadow-[2px_2px_0_0_#15110e] transition-[transform,box-shadow,background-color,color,border-color] duration-150 ease-out hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0_0_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-[2px_2px_0_0_#15110e] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: cn("bg-ember text-ink hover:bg-heat-raw-bg", PRIMARY_PRESS_CLASSES),
  secondary: cn("bg-card text-ink hover:bg-tint", FLAT_BUTTON_CLASSES),
  sun: cn("bg-sun text-ink hover:bg-tint", FLAT_BUTTON_CLASSES),
  ink: cn("bg-ink text-paper hover:bg-ink/90", FLAT_BUTTON_CLASSES),
  ghost:
    "bg-transparent text-ink border-2 border-transparent shadow-none transition-[transform,box-shadow,background-color,color,border-color] duration-150 ease-out hover:-translate-x-[2px] hover:-translate-y-[2px] hover:bg-tint/70 hover:border-ink/25 hover:shadow-[5px_5px_0_0_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-65 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0",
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
    "group inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans tracking-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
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
