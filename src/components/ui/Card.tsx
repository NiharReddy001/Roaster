import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardSurface = "card" | "paper" | "sun" | "ember" | "ink" | "mint";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  interactive?: boolean;
}

/* Hierarchy rule: only primary cards ("card") carry the heavy offset shadow */
const SURFACE_CLASSES: Record<CardSurface, string> = {
  card: "bg-card text-ink border-2 border-ink shadow-[var(--shadow-tier-primary)]",
  paper: "bg-paper text-ink border-2 border-ink/85 shadow-none",
  sun: "bg-sun text-ink border-2 border-ink shadow-none",
  ember: "bg-ember text-ink border-2 border-ink shadow-none",
  ink: "bg-ink text-paper border-2 border-ink shadow-none",
  mint: "bg-mint text-ink border-2 border-ink shadow-none",
};

export function Card({
  surface = "card",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  const isPrimary = surface === "card";

  return (
    <div
      className={cn(
        "rounded-card",
        SURFACE_CLASSES[surface],
        interactive &&
          (isPrimary
            ? "roast-interactive"
            : "transition-colors duration-100 hover:border-ink"),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
