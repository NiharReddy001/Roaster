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
        "inline-flex min-h-[40px] md:min-h-0 md:h-8 cursor-pointer items-center justify-center rounded-full border border-[#E3E8EE] bg-white px-3.5 font-mono text-[12.5px] text-[#425466] shadow-[0_1px_2px_rgba(50,50,93,0.04)] transition-[border-color,color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#635BFF]/40 hover:bg-[#635BFF]/[0.06] hover:text-[#0A2540] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
        active && "border-[#635BFF]/50 bg-[#635BFF]/[0.08] text-[#0A2540]",
        className
      )}
      {...props}
    />
  );
}
