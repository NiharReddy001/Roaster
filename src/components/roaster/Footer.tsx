"use client";

import Link from "next/link";
import { useAccount } from "./AccountProvider";
import { BrandMark } from "./Navbar";

export function Footer() {
  const { user } = useAccount();

  return (
    <footer className="relative z-10 border-t-2 border-[#111111] bg-[#111111] py-14 text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
        <div className="flex flex-col items-start justify-between gap-6 border-b-2 border-paper/20 pb-8 lg:flex-row lg:items-end">
          <div className="space-y-2.5">
            <Link
              href="/"
              prefetch={true}
              className="inline-flex items-center gap-3.5 rounded-[2px] roast-focus-ring"
            >
              <BrandMark size={40} />
              <span className="font-display text-[clamp(36px,5vw,56px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-paper">
                Roaster
              </span>
            </Link>
            <p className="max-w-md text-[16px] leading-[1.55] text-paper/85">
              Above-the-fold conversion audits with concrete copy rewrites.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 whitespace-nowrap text-[15px] font-bold md:flex-nowrap"
          >
            <Link
              href="/"
              prefetch={true}
              className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Home
            </Link>
            <Link
              href="/#methodology"
              prefetch={true}
              className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Methodology
            </Link>
            <Link
              href="/r/resend-com-preset"
              prefetch={true}
              className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 font-mono text-[14px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              resend.com
            </Link>
            <Link
              href="/r/cal-com-preset"
              prefetch={true}
              className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 font-mono text-[14px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              cal.com
            </Link>
            <Link
              href="/r/posthog-com-preset"
              prefetch={true}
              className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 font-mono text-[14px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              posthog.com
            </Link>
            {user ? (
              <Link
                href="/dashboard"
                prefetch={true}
                className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  prefetch={true}
                  className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  prefetch={true}
                  className="inline-flex min-h-[40px] items-center rounded-[2px] px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 text-[15px] text-paper/80 sm:flex-row sm:items-center">
          <p>Built by Nihar · Four pillars, zero fluff.</p>
          <p className="flex flex-wrap items-center gap-2 font-mono text-[13px] text-sun">
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1"
            >
              <span className="h-2.5 w-2.5 rounded-[2px] border border-heat-burnt-fg bg-heat-burnt-bg" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-heat-raw-bg" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-heat-medium-bg" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-heat-golden-bg" />
            </span>
            <span>BURNT &lt;50 · RAW 50–69 · MEDIUM 70–84 · GOLDEN 85+</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
