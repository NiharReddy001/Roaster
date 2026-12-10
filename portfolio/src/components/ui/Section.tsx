import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

export type SectionBg = "paper" | "sun" | "ink" | "ember" | "card";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  bg?: SectionBg;
  padded?: boolean;
  borderY?: boolean;
  containerClassName?: string;
}

const BG_CLASSES: Record<SectionBg, string> = {
  paper: "bg-paper text-ink",
  sun: "bg-sun text-ink",
  ink: "bg-ink text-paper",
  ember: "bg-ember text-ink",
  card: "bg-card text-ink",
};

export function Section({
  bg = "paper",
  padded = true,
  borderY = false,
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative w-full",
        BG_CLASSES[bg],
        borderY && "border-y-2 border-ink",
        padded && "py-16 lg:py-[112px]",
        className
      )}
      {...props}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
