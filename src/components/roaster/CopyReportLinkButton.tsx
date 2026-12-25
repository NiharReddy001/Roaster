"use client";

import { Check, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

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
      {copied ? (
        <Check aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[2.5] text-ink" />
      ) : (
        <Link2 aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[2.5] text-ink" />
      )}
      <span className="whitespace-nowrap">
        {copied ? "Copied ✓" : "Copy share link"}
      </span>
    </Button>
  );
}
