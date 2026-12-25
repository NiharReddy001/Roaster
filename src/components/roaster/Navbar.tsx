"use client";

import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  STARTER_OFFER_SHORT,
  STARTER_ROASTS_COUNT,
} from "@/lib/scoring-metadata";
import { useAccount } from "./AccountProvider";
import { PendingLink } from "./PendingLink";

const PRIMARY_NAV_LINKS = [
  { href: "/#samples", label: "Sample roasts" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#methodology", label: "Methodology" },
] as const;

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
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="32" height="32" rx="6" className="fill-ember" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.5 5H18.5C22.8 5 25 7.4 25 11.25C25 14.3 23.3 16.5 20.5 17.2L25.2 22.5H19.2L15.2 17.5H13V22.5H7.5V5ZM13 9.2V13.3H17.8C19.2 13.3 19.9 12.5 19.9 11.25C19.9 10 19.2 9.2 17.8 9.2H13Z"
        fill="#111111"
      />
      <path d="M7 25.6L25.2 24.8V27.8L7 28.4V25.6Z" fill="#FACC15" />
    </svg>
  );
}

const NAV_LINK_CLASS =
  "group inline-flex min-h-[44px] items-center whitespace-nowrap rounded-control px-3 text-[15px] font-bold text-ink transition-colors duration-100 hover:bg-tint/70 roast-focus-ring";

const NAV_UNDERLINE_CLASS =
  "relative after:absolute after:-bottom-0.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-200 after:ease-out group-hover:after:scale-x-100 motion-reduce:after:transition-none";

const MOBILE_LINK_CLASS =
  "inline-flex min-h-[44px] w-full items-center justify-start rounded-control border border-ink/25 bg-card px-4 text-[15px] font-bold text-ink transition-colors duration-100 hover:bg-tint/70 roast-focus-ring";

function BrandLogo() {
  return (
    <Link
      href="/"
      prefetch={true}
      className="inline-flex min-h-[48px] shrink-0 items-center justify-self-start gap-2.5 rounded-[2px] px-0.5 roast-focus-ring"
    >
      <BrandMark className="h-6 w-6 sm:h-7 sm:w-7" />
      <span className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink sm:text-[24px]">
        Roaster
      </span>
    </Link>
  );
}

function NavbarContent({ pathname }: { pathname: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { user } = useAccount();

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }

  const isLogin = pathname === "/login";
  const isSignup = pathname === "/signup";
  const isAuthPage = isLogin || isSignup;
  const isDashboard = pathname === "/dashboard";

  const remaining = user ? Math.max(0, user.maxAudits - user.auditsUsed) : 0;
  const maxAudits = user?.maxAudits ?? STARTER_ROASTS_COUNT;

  const authSwitch = isLogin
    ? { href: "/signup", label: "Create account" }
    : { href: "/login", label: "Log in" };

  return (
    <>
      <div
        className={cn(
          "mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-6 py-2",
          !isAuthPage && "lg:grid lg:grid-cols-[1fr_auto_1fr]"
        )}
      >
        <BrandLogo />

        {isAuthPage ? (
          <nav
            aria-label="Account navigation"
            className="hidden shrink-0 items-center gap-2.5 lg:flex"
          >
            <Link
              href="/"
              prefetch={true}
              className={buttonStyles({
                variant: "secondary",
                size: "md",
                className: "min-h-[44px] rounded-full bg-white px-4 text-[14px]",
              })}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
              <span>Home</span>
            </Link>

            <PendingLink
              href={authSwitch.href}
              prefetch={true}
              showInlineSpinner
              className={buttonStyles({
                variant: "ink",
                size: "md",
                className: "min-h-[44px] rounded-control px-4 text-[14px]",
              })}
            >
              {authSwitch.label}
            </PendingLink>
          </nav>
        ) : (
          <>
            <nav
              aria-label="Primary navigation"
              className="hidden items-center justify-self-center gap-1 lg:flex"
            >
              {PRIMARY_NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  prefetch={true}
                  className={NAV_LINK_CLASS}
                >
                  <span className={NAV_UNDERLINE_CLASS}>{link.label}</span>
                </Link>
              ))}
            </nav>

            <div className="hidden shrink-0 items-center justify-self-end gap-2.5 lg:flex">
              {user ? (
                isDashboard ? (
                  <>
                    <span
                      aria-label={`${remaining} of ${maxAudits} Starter roasts left`}
                      className={cn(
                        "inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[2px] border-2 border-[#111111] px-3 font-mono text-[13px] font-bold tracking-[0.04em] text-ink",
                        remaining === 0 ? "bg-ember" : "bg-sun"
                      )}
                    >
                      {remaining}/{maxAudits} LEFT
                    </span>

                    <Button
                      variant="ghost"
                      size="md"
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="min-h-[44px] rounded-control px-3 text-[15px]"
                    >
                      <LogOut
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                      <span>Log out</span>
                    </Button>
                  </>
                ) : (
                  <Link
                    href="/dashboard"
                    prefetch={true}
                    className={buttonStyles({
                      variant: "primary",
                      size: "md",
                      className: "min-h-[44px] rounded-control px-4 text-[15px]",
                    })}
                  >
                    <LayoutDashboard
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                    <span>Dashboard</span>
                  </Link>
                )
              ) : (
                <>
                  <PendingLink
                    href="/login"
                    prefetch={true}
                    showInlineSpinner
                    className={buttonStyles({
                      variant: "ghost",
                      size: "md",
                      className: "min-h-[44px] rounded-control px-3 text-[15px]",
                    })}
                  >
                    Log in
                  </PendingLink>

                  <PendingLink
                    href="/signup"
                    prefetch={true}
                    showInlineSpinner
                    className={buttonStyles({
                      variant: "primary",
                      size: "md",
                      className: "min-h-[44px] rounded-control px-4 text-[15px]",
                    })}
                  >
                    {STARTER_OFFER_SHORT}
                  </PendingLink>
                </>
              )}
            </div>
          </>
        )}

        {/* Mobile Compact Trigger */}
        <div className="flex shrink-0 items-center justify-self-end gap-1.5 lg:hidden">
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
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 stroke-[2.5]"
              />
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
            {isAuthPage ? (
              <>
                <Link
                  href="/"
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className={buttonStyles({
                    variant: "secondary",
                    size: "lg",
                    className: "min-h-[44px] w-full justify-start rounded-full bg-white px-4 text-[15px]",
                  })}
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                  <span>Home</span>
                </Link>

                <PendingLink
                  href={authSwitch.href}
                  prefetch={true}
                  showInlineSpinner
                  onClick={() => setMobileOpen(false)}
                  className={buttonStyles({
                    variant: "ink",
                    size: "lg",
                    className: "min-h-[44px] w-full justify-start rounded-control px-4 text-[15px]",
                  })}
                >
                  {authSwitch.label}
                </PendingLink>
              </>
            ) : (
              <>
                {PRIMARY_NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={MOBILE_LINK_CLASS}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="mt-1 border-t-2 border-ink/15 pt-3">
                  {user ? (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-[4px] border-2 border-[#111111] bg-white px-4 py-2.5">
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

                      {!isDashboard ? (
                        <Link
                          href="/dashboard"
                          prefetch={true}
                          onClick={() => setMobileOpen(false)}
                          className={buttonStyles({
                            variant: "primary",
                            size: "lg",
                            className: "min-h-[44px] w-full rounded-[4px]",
                          })}
                        >
                          <LayoutDashboard
                            aria-hidden="true"
                            className="h-4 w-4 stroke-[2.5]"
                          />
                          <span>Dashboard</span>
                        </Link>
                      ) : null}

                      <Button
                        variant="ghost"
                        size="lg"
                        onClick={() => {
                          setMobileOpen(false);
                          void signOut({ callbackUrl: "/" });
                        }}
                        className="min-h-[44px] w-full rounded-[4px] border-2 border-[#111111] bg-white"
                      >
                        <LogOut
                          aria-hidden="true"
                          className="h-4 w-4 stroke-[2.5]"
                        />
                        <span>Log out</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <PendingLink
                        href="/login"
                        prefetch={true}
                        showInlineSpinner
                        onClick={() => setMobileOpen(false)}
                        className={buttonStyles({
                          variant: "ghost",
                          size: "lg",
                          className:
                            "min-h-[44px] w-full rounded-control border border-ink/25 bg-card",
                        })}
                      >
                        Log in
                      </PendingLink>
                      <PendingLink
                        href="/signup"
                        prefetch={true}
                        showInlineSpinner
                        onClick={() => setMobileOpen(false)}
                        className={buttonStyles({
                          variant: "primary",
                          size: "lg",
                          className: "min-h-[44px] w-full rounded-control",
                        })}
                      >
                        {STARTER_OFFER_SHORT}
                      </PendingLink>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </>
  );
}

function NavbarPathnameBridge() {
  const pathname = usePathname();
  return <NavbarContent pathname={pathname} />;
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#111111] bg-paper">
      <Suspense fallback={<NavbarContent pathname="/" />}>
        <NavbarPathnameBridge />
      </Suspense>
    </header>
  );
}
