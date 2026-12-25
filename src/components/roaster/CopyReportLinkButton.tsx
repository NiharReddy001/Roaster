"use client";

import { Check, Link2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { SMOOTH_REVEAL_EASE } from "@/lib/motion";

interface CopyReportLinkButtonProps {
  slug: string;
  className?: string;
}

function getShareUrl(slug: string): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${baseUrl}/r/${slug}`;
}

export function CopyReportLinkButton({
  slug,
  className,
}: CopyReportLinkButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getShareUrl(slug));
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="md"
      onClick={handleCopy}
      className={cn(
        "justify-center gap-2 tracking-normal [word-spacing:0.06em]",
        copied && "bg-mint text-ink hover:bg-mint",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "copied" : "copy"}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.16, ease: SMOOTH_REVEAL_EASE }}
          className="inline-flex items-center gap-2"
        >
          {copied ? (
            <Check
              aria-hidden="true"
              className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
            />
          ) : (
            <Link2
              aria-hidden="true"
              className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
            />
          )}
          <span className="whitespace-nowrap">
            {copied ? "Copied ✓" : "Copy share link"}
          </span>
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}
