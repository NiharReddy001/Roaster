import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#635BFF] text-white border border-transparent shadow-[0_1px_2px_rgba(10,37,64,0.12)] hover:bg-[#5248E5] active:scale-[0.98]",
  secondary:
    "bg-white border border-[#E3E8EE] text-[#0A2540] shadow-[0_1px_2px_rgba(50,50,93,0.06)] hover:border-[#CBD5E1] hover:bg-[#F7FAFC] active:scale-[0.98]",
  ghost:
    "bg-transparent text-[#425466] hover:bg-[#F0F4F8] hover:text-[#0A2540] active:scale-[0.98]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "h-10 px-4 rounded-lg text-[14px] font-semibold",
  lg: "h-11 px-5 rounded-lg text-[15px] font-semibold",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans transition-[background-color,color,border-color,transform,box-shadow,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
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
