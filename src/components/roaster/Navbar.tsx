"use client";

import {
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useAccount } from "./AccountProvider";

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
        rx="4"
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

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, resolved } = useAccount();

  const remaining = user ? Math.max(0, user.maxAudits - user.auditsUsed) : 0;
  const maxAudits = user?.maxAudits ?? 5;

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#111111] bg-paper">
      <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-3 px-6 py-2">
        <Link
          href="/"
          prefetch={true}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-[2px] px-0.5 roast-focus-ring"
        >
          <BrandMark className="h-6 w-6 sm:h-7 sm:w-7" />
          <span className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink sm:text-[24px]">
            Roaster
          </span>
        </Link>

        {/* Desktop Navigation — 100% stable slots across all pages */}
        <nav
          aria-label="Primary navigation"
          className="hidden shrink-0 items-center gap-2.5 lg:flex"
        >
          {!resolved ? (
            <div
              aria-hidden="true"
              className="h-[44px] w-[300px] rounded-[4px] border-2 border-[#111111]/25 bg-skeleton"
            />
          ) : user ? (
            <>
              <span
                aria-label={`${remaining} of ${maxAudits} Starter roasts left`}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-[2px] border-2 border-[#111111] px-3 font-mono text-[13px] font-bold tracking-[0.04em] text-ink",
                  remaining === 0 ? "bg-ember" : "bg-sun"
                )}
              >
                {remaining}/{maxAudits} LEFT
              </span>

              <Link
                href="/dashboard"
                prefetch={true}
                className={buttonStyles({
                  variant: "ghost",
                  size: "md",
                  className: "min-h-[44px] rounded-control px-3 text-[15px]",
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
                className="min-h-[44px] rounded-control px-3 text-[15px]"
              >
                <LogOut aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                <span>Log out</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/demo"
                prefetch={true}
                className={buttonStyles({
                  variant: "ghost",
                  size: "md",
                  className: "min-h-[44px] rounded-control px-3 text-[15px]",
                })}
              >
                <Sparkles aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                <span>Try free demo</span>
              </Link>

              <Link
                href="/login"
                prefetch={true}
                className={buttonStyles({
                  variant: "ghost",
                  size: "md",
                  className: "min-h-[44px] rounded-control px-3 text-[15px]",
                })}
              >
                Log in
              </Link>

              <Link
                href="/signup"
                prefetch={true}
                className={buttonStyles({
                  variant: "primary",
                  size: "md",
                  className: "min-h-[44px] rounded-control px-4 text-[15px]",
                })}
              >
                Sign up
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Compact Trigger */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <Button
            variant="secondary"
            size="md"
            aria-expanded={mobileOpen}
            aria-controls="roaster-mobile-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="min-h-[44px] rounded-[4px] px-3 text-[14px]"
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
          className="border-t-2 border-[#111111] bg-paper px-6 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-2.5">
            {user ? (
              <>
                <div className="flex items-center justify-between rounded-[4px] border-2 border-[#111111] bg-white px-4 py-3">
                  <span className="truncate font-sans text-[15px] font-bold text-ink">
                    {user.email}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-[2px] border-2 border-[#111111] px-2.5 py-1 font-mono text-[13px] font-bold text-ink",
                      remaining === 0 ? "bg-ember" : "bg-sun"
                    )}
                  >
                    {remaining}/{maxAudits} LEFT
                  </span>
                </div>

                <Link
                  href="/dashboard"
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className={buttonStyles({
                    variant: "primary",
                    size: "lg",
                    className: "w-full rounded-[4px]",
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
                  className="w-full rounded-[4px] border-2 border-[#111111] bg-white"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                  <span>Log out</span>
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/demo"
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className={buttonStyles({
                    variant: "ghost",
                    size: "lg",
                    className: "w-full rounded-control border border-ink/25 bg-card",
                  })}
                >
                  <Sparkles aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
                  <span>Try free demo</span>
                </Link>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({
                      variant: "ghost",
                      size: "lg",
                      className: "w-full rounded-control border border-ink/25 bg-card",
                    })}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({
                      variant: "primary",
                      size: "lg",
                      className: "w-full rounded-control",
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
  );
}
