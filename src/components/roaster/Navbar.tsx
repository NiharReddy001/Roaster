"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { type AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";

interface NavbarProps {
  mode: "home" | "demo" | "report" | "auth" | "dashboard";
  slug?: string;
  initialUser?: AccountUser | null;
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

export function Navbar({ mode, slug, initialUser }: NavbarProps) {
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clientAccount, setClientAccount] = useState<{
    loaded: boolean;
    user: AccountUser | null;
  }>({
    loaded: false,
    user: null,
  });
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const user = clientAccount.loaded ? clientAccount.user : (initialUser ?? null);
  const accountResolved = initialUser !== undefined || clientAccount.loaded;

  const loadAccount = useCallback(async () => {
    try {
      const res = await fetch("/api/account/me", { cache: "no-store" });
      if (!res.ok) {
        setClientAccount((prev) => ({ ...prev, loaded: true }));
        return;
      }
      const data = (await res.json()) as { user?: AccountUser | null };
      setClientAccount({ loaded: true, user: data.user ?? null });
    } catch {
      setClientAccount((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  useEffect(() => {
    if (initialUser === undefined) {
      const id = requestAnimationFrame(() => {
        void loadAccount();
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [initialUser, loadAccount]);

  useEffect(() => {
    function handleAccountUpdated() {
      void loadAccount();
    }
    window.addEventListener("roaster:account-updated", handleAccountUpdated);
    return () => {
      window.removeEventListener(
        "roaster:account-updated",
        handleAccountUpdated
      );
    };
  }, [loadAccount]);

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

  function handleMethodologyClick() {
    setMobileOpen(false);
    if (mode === "home") {
      const el = document.getElementById("how-it-works");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  const remaining = user ? Math.max(0, user.maxAudits - user.auditsUsed) : 0;
  const maxAudits = user?.maxAudits ?? 5;
  const auditAnotherHref = user ? "/dashboard" : "/demo";

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-paper">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-tag px-0.5 roast-focus-ring sm:gap-2.5 sm:px-1"
            >
              <BrandMark className="h-6 w-6 sm:h-7 sm:w-7" />
              <span className="font-display text-[20px] font-extrabold tracking-[-0.03em] text-ink sm:text-[24px]">
                Roaster
              </span>
            </Link>

            {mode === "home" ? (
              <a
                href="#how-it-works"
                onClick={(e) => {
                  if (document.getElementById("how-it-works")) {
                    e.preventDefault();
                    handleMethodologyClick();
                  }
                }}
                className="hidden min-h-[44px] items-center rounded-tag px-1 font-sans text-[16px] font-bold text-ink underline-offset-4 hover:underline roast-focus-ring lg:inline-flex"
              >
                Methodology
              </a>
            ) : (
              <Link
                href="/#how-it-works"
                className="hidden min-h-[44px] items-center rounded-tag px-1 font-sans text-[16px] font-bold text-ink underline-offset-4 hover:underline roast-focus-ring lg:inline-flex"
              >
                Methodology
              </Link>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden shrink-0 items-center gap-2.5 lg:flex"
          >
            {mode === "report" && slug ? (
              <Button
                variant="secondary"
                size="md"
                aria-label="Copy share link"
                onClick={handleCopyLink}
                className={cn(
                  "min-h-[44px] px-3.5 text-[15px]",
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
                <span>{copied ? "Copied" : "Copy share link"}</span>
              </Button>
            ) : null}

            {!accountResolved ? (
              <div
                aria-hidden="true"
                className="h-[44px] w-48 rounded-control border-2 border-dashed border-ink/25 bg-skeleton"
              />
            ) : user ? (
              <>
                {mode === "report" ? (
                  <Link
                    href={auditAnotherHref}
                    className={buttonStyles({
                      variant: "primary",
                      size: "md",
                      className: "min-h-[44px] px-3.5 text-[15px]",
                    })}
                  >
                    <span>Audit another page</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                  </Link>
                ) : null}

                <span
                  aria-label={`${remaining} of ${maxAudits} Starter roasts left`}
                  className={cn(
                    "inline-flex min-h-[44px] items-center rounded-tag border-2 border-ink px-3 font-mono text-[13px] font-bold tracking-[0.04em] text-ink",
                    remaining === 0 ? "bg-ember" : "bg-sun"
                  )}
                >
                  {remaining}/{maxAudits} LEFT
                </span>

                <Link
                  href="/dashboard"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "md",
                    className: "min-h-[44px] bg-paper px-3.5 text-[15px]",
                  })}
                >
                  <LayoutDashboard
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                  <span>Dashboard</span>
                </Link>

                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="min-h-[44px] px-3 text-[15px]"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                  <span>Log out</span>
                </Button>
              </>
            ) : (
              <>
                {mode === "report" ? (
                  <Link
                    href={auditAnotherHref}
                    className={buttonStyles({
                      variant: "secondary",
                      size: "md",
                      className: "min-h-[44px] px-3.5 text-[15px]",
                    })}
                  >
                    <span>Audit another page</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                  </Link>
                ) : null}

                <Link
                  href="/demo"
                  className={buttonStyles({
                    variant: "sun",
                    size: "md",
                    className: "min-h-[44px] px-3.5 text-[15px]",
                  })}
                >
                  <Sparkles aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                  <span>Try free demo</span>
                </Link>

                <Link
                  href="/login"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "md",
                    className: "min-h-[44px] bg-paper px-3.5 text-[15px]",
                  })}
                >
                  Log in
                </Link>

                <Link
                  href="/signup"
                  className={buttonStyles({
                    variant: "primary",
                    size: "md",
                    className: "min-h-[44px] px-3.5 text-[15px]",
                  })}
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Compact Controls */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {mode === "report" && slug ? (
              <Button
                variant="secondary"
                size="md"
                aria-label="Copy share link"
                onClick={handleCopyLink}
                className={cn(
                  "min-h-[44px] px-2.5 text-[14px]",
                  copied && "bg-mint hover:bg-mint"
                )}
              >
                {copied ? (
                  <Check aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                ) : (
                  <Copy aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                )}
                <span>{copied ? "Copied" : "Share"}</span>
              </Button>
            ) : null}

            <Button
              variant="secondary"
              size="md"
              aria-expanded={mobileOpen}
              aria-controls="roaster-mobile-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="min-h-[44px] px-3 text-[14px]"
            >
              <span>Menu</span>
              {mobileOpen ? (
                <ChevronUp aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
              ) : (
                <ChevronDown aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileOpen ? (
          <nav
            id="roaster-mobile-menu"
            aria-label="Mobile navigation"
            className="border-t-2 border-ink bg-paper px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-2.5">
              <Link
                href="/#how-it-works"
                onClick={handleMethodologyClick}
                className={buttonStyles({
                  variant: "secondary",
                  size: "lg",
                  className: "w-full",
                })}
              >
                Methodology
              </Link>

              {user ? (
                <>
                  <div className="flex items-center justify-between rounded-control border-2 border-ink bg-card px-4 py-3">
                    <span className="truncate font-sans text-[15px] font-bold text-ink">
                      {user.email}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-tag border-2 border-ink px-2.5 py-1 font-mono text-[13px] font-bold text-ink",
                        remaining === 0 ? "bg-ember" : "bg-sun"
                      )}
                    >
                      {remaining}/{maxAudits} LEFT
                    </span>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({
                      variant: "primary",
                      size: "lg",
                      className: "w-full",
                    })}
                  >
                    <LayoutDashboard
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                    <span>Dashboard</span>
                  </Link>

                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut({ callbackUrl: "/" });
                    }}
                    className="w-full border-2 border-ink bg-card"
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                    <span>Log out</span>
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/demo"
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({
                      variant: "sun",
                      size: "lg",
                      className: "w-full",
                    })}
                  >
                    <Sparkles aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                    <span>Try free demo</span>
                  </Link>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={buttonStyles({
                        variant: "secondary",
                        size: "lg",
                        className: "w-full",
                      })}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                        className: "w-full",
                      })}
                    >
                      Sign up
                    </Link>
                  </div>
                </>
              )}
            </div>
          </nav>
        ) : null}
      </header>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}
