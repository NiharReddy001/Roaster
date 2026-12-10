import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "sun" | "ink" | "ghost";
export type ButtonSize = "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-ember text-ink border-2 border-ink shadow-button roast-interactive hover:bg-ember",
  secondary:
    "bg-card text-ink border-2 border-ink shadow-button roast-interactive hover:bg-sun",
  sun: "bg-sun text-ink border-2 border-ink shadow-button roast-interactive",
  ink: "bg-ink text-paper border-2 border-ink shadow-button roast-interactive",
  ghost:
    "bg-transparent text-ink border-2 border-transparent transition-[background-color,border-color,color] duration-150 hover:bg-sun hover:border-ink",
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
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans tracking-[-0.01em] roast-focus-ring disabled:pointer-events-none disabled:opacity-50",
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
