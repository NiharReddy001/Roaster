import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  error?: boolean;
}

export function Input({
  ref,
  error = false,
  className,
  ...props
}: InputProps) {
  return (
    <input
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        "min-h-[48px] w-full rounded-control border-2 bg-card px-3.5 font-sans text-[17px] font-medium text-ink placeholder:font-normal placeholder:text-ink/55 transition-colors duration-150 focus-visible:outline-none",
        error ? "border-ember" : "border-ink",
        className
      )}
      {...props}
    />
  );
}
