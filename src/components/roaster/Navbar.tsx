"use client";

import { ArrowRight, ArrowUp, Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { InteractiveHoverLink } from "@/components/ui/interactive-hover-button";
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

export function BrandMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" fill="#0A2540" />
      <path d="M6.5 8.5L13.5 6L17.5 8.5L10.5 11L6.5 8.5Z" fill="#635BFF" />
      <path d="M6.5 12.25L13.5 9.75L17.5 12.25L10.5 14.75L6.5 12.25Z" fill="#8E87FF" />
      <path d="M6.5 16L13.5 13.5L17.5 16L10.5 18.5L6.5 16Z" fill="#FFFFFF" />
    </svg>
  );
}

export function Navbar({
  mode,
  slug,
  showHomePrimaryCta = false,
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
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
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
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#E3E8EE]/90 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-4 px-6">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
          >
            <BrandMark />
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-[#0A2540]">
              Roaster
            </span>
            <span className="hidden rounded-md border border-[#E3E8EE] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] text-[#697386] sm:inline-block">
              CRO ENGINE
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2.5">
            {mode === "home" ? (
              <>
                <Button variant="ghost" size="md" onClick={handleHowItWorks}>
                  Methodology
                </Button>
                <AnimatePresence>
                  {showHomePrimaryCta ? (
                    <motion.button
                      key="nav-audit-cta"
                      type="button"
                      initial={{ opacity: 0, transform: "translateY(6px)" }}
                      animate={{ opacity: 1, transform: "translateY(0px)" }}
                      exit={{ opacity: 0, transform: "translateY(6px)" }}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      whileHover={{ transform: "translateY(-1px)" }}
                      whileTap={{ transform: "scale(0.98)" }}
                      onClick={() => {
                        if (onRoastClick) {
                          onRoastClick();
                        } else {
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#635BFF] px-3.5 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(10,37,64,0.12)] transition-colors duration-150 hover:bg-[#5248E5] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
                    >
                      <span>Audit a URL</span>
                      <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                    </motion.button>
                  ) : null}
                </AnimatePresence>
              </>
            ) : (
              <>
                {slug ? (
                  <Button
                    variant="secondary"
                    size="md"
                    aria-label="Copy share link"
                    onClick={handleCopyLink}
                    className="h-9 px-3 text-[13px] sm:px-3.5 sm:text-[13.5px]"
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
                          <Check
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-[#15B77E]"
                          />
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
                          <Copy
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-[#697386]"
                          />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="sm:hidden">{copied ? "Copied" : "Copy"}</span>
                    <span className="hidden sm:inline">
                      {copied ? "Copied" : "Copy share link"}
                    </span>
                  </Button>
                ) : null}
                <InteractiveHoverLink
                  href="/"
                  variant="primary"
                  size="md"
                  aria-label="Audit another page"
                  hoverIcon={<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />}
                  className="h-9 px-3 text-[13px] sm:px-4 sm:text-[13.5px]"
                >
                  <span className="sm:hidden">New audit</span>
                  <span className="hidden sm:inline">Audit another page</span>
                </InteractiveHoverLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
