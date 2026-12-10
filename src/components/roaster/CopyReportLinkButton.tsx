"use client";

import { Check, Link2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

interface CopyReportLinkButtonProps {
  slug: string;
}

function getShareUrl(slug: string): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${baseUrl}/r/${slug}`;
}

export function CopyReportLinkButton({ slug }: CopyReportLinkButtonProps) {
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
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="md"
      onClick={handleCopy}
      className="w-full justify-center text-[13.5px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, transform: "scale(0.85)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.85)" }}
            transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
            className="inline-flex items-center"
          >
            <Check aria-hidden="true" className="h-4 w-4 text-[#15B77E]" />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, transform: "scale(0.85)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.85)" }}
            transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
            className="inline-flex items-center"
          >
            <Link2 aria-hidden="true" className="h-4 w-4 text-[#697386]" />
          </motion.span>
        )}
      </AnimatePresence>
      <span>{copied ? "Share link copied" : "Copy share link"}</span>
    </Button>
  );
}
