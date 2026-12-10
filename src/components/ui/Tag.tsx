import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type TagTone =
  | "paper"
  | "card"
  | "ink"
  | "ember"
  | "sun"
  | "mint"
  | "sky"
  | "burnt";

interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: TagTone;
}

const TONE_CLASSES: Record<TagTone, string> = {
  paper: "bg-paper text-ink border-ink",
  card: "bg-card text-ink border-ink",
  ink: "bg-ink text-paper border-ink",
  ember: "bg-ember text-ink border-ink",
  sun: "bg-sun text-ink border-ink",
  mint: "bg-mint text-ink border-ink",
  sky: "bg-sky text-ink border-ink",
  burnt: "bg-ink text-ember border-ink",
};

export function Tag({
  tone = "paper",
  className,
  children,
  ...props
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-tag border-2 px-2.5 py-1 font-sans text-[13px] font-bold uppercase leading-none tracking-[0.04em]",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
