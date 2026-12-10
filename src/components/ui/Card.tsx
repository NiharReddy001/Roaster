import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardSurface = "card" | "paper" | "sun" | "ember" | "ink" | "mint";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  interactive?: boolean;
}

const SURFACE_CLASSES: Record<CardSurface, string> = {
  card: "bg-card text-ink",
  paper: "bg-paper text-ink",
  sun: "bg-sun text-ink",
  ember: "bg-ember text-ink",
  ink: "bg-ink text-paper",
  mint: "bg-mint text-ink",
};

export function Card({
  surface = "card",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border-2 border-ink shadow-card",
        SURFACE_CLASSES[surface],
        interactive && "roast-interactive",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
