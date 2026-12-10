import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Chip({
  active = false,
  className,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-tag border-2 border-ink bg-card px-3.5 font-mono text-[14px] font-semibold text-ink shadow-button roast-interactive roast-focus-ring disabled:pointer-events-none disabled:opacity-50",
        active && "bg-sun",
        className
      )}
      {...props}
    />
  );
}
