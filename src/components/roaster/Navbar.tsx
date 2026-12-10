"use client";

import { ArrowRight, ArrowUp, Check, Copy } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

interface NavbarProps {
  mode: "home" | "report";
  slug?: string;
  showHomePrimaryCta?: boolean;
  onRoastClick?: () => void;
}

function getShareUrl(slug: string): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${baseUrl}/r/${slug}`;
}

export function BrandMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="6"
        className="fill-ink stroke-ink"
        strokeWidth="2"
      />
      <path
        d="M14.5 4.5L20 11.5L17.5 14L20.5 18.5L14 23.5L7.5 18.5L10.5 13L8.5 10.5L14.5 4.5Z"
        className="fill-ember"
      />
      <path
        d="M14 11L17 15.5L14 20.5L11 15.5L14 11Z"
        className="fill-sun"
      />
    </svg>
  );
}

export function Navbar({
  mode,
  slug,
  onRoastClick,
}: NavbarProps) {
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyLink = useCallback(async () => {
    if (!slug) {
      return;
    }
    try {
      await navigator.clipboard.writeText(getShareUrl(slug));
      setCopied(true);
      setToastMessage("Share link copied");
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 1200);
    } catch {
      setToastMessage("Unable to copy share link");
    }
  }, [slug]);

  function handleHowItWorks() {
    const el = document.getElementById("how-it-works");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-paper">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-tag px-0.5 roast-focus-ring sm:gap-2.5 sm:px-1"
          >
            <BrandMark className="h-6 w-6 sm:h-7 sm:w-7" />
            <span className="font-display text-[20px] font-extrabold tracking-[-0.03em] text-ink sm:text-[24px]">
              Roaster
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex shrink-0 items-center gap-1.5 sm:gap-3"
          >
            {mode === "home" ? (
              <>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleHowItWorks}
                  className="px-2.5 text-[14px] sm:px-4 sm:text-[16px]"
                >
                  Methodology
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (onRoastClick) {
                      onRoastClick();
                    } else {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="px-2.5 text-[14px] sm:px-4 sm:text-[16px]"
                >
                  <span className="sm:hidden">Audit URL</span>
                  <span className="hidden sm:inline">Audit a URL</span>
                  <ArrowUp aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                </Button>
              </>
            ) : (
              <>
                {slug ? (
                  <Button
                    variant="secondary"
                    size="md"
                    aria-label="Copy share link"
                    onClick={handleCopyLink}
                    className={cn(
                      "px-2.5 text-[14px] sm:px-4 sm:text-[16px]",
                      copied && "bg-mint hover:bg-mint"
                    )}
                  >
                    {copied ? (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
                      />
                    ) : (
                      <Copy
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 stroke-[2.5] text-ink"
                      />
                    )}
                    <span className="sm:hidden">{copied ? "Copied" : "Share"}</span>
                    <span className="hidden sm:inline">
                      {copied ? "Copied" : "Copy share link"}
                    </span>
                  </Button>
                ) : null}
                <Link
                  href="/"
                  aria-label="Audit another page"
                  className={buttonStyles({
                    variant: "primary",
                    size: "md",
                    className: "px-2.5 text-[14px] sm:px-4 sm:text-[16px]",
                  })}
                >
                  <span className="sm:hidden">New audit</span>
                  <span className="hidden sm:inline">Audit another page</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
