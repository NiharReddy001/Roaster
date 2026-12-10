"use client";

import { Check, Link2 } from "lucide-react";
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
      className="w-full justify-center"
    >
      {copied ? (
        <Check aria-hidden="true" className="h-4 w-4 stroke-[2.5] text-ink" />
      ) : (
        <Link2 aria-hidden="true" className="h-4 w-4 stroke-[2.5] text-ink" />
      )}
      <span>{copied ? "Share link copied" : "Copy share link"}</span>
    </Button>
  );
}
