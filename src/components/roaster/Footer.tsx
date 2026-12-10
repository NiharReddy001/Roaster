import Link from "next/link";
import { BMC_URL } from "@/lib/account";
import { CoffeeMark } from "./CoffeeMark";
import { BrandMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="relative z-10 border-t-2 border-ink bg-ink py-16 text-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 border-b-2 border-paper/20 pb-10 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-4 rounded-tag roast-focus-ring"
            >
              <BrandMark size={48} />
              <span className="font-display text-[clamp(48px,7vw,84px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-paper">
                Roaster
              </span>
            </Link>
            <p className="max-w-md text-[17px] leading-[1.6] text-paper/85">
              Above-the-fold conversion audits with concrete copy rewrites.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[16px] font-bold"
          >
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Home
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Methodology
            </Link>
            <Link
              href="/r/resend-com-preset"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 font-mono text-[15px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              resend.com
            </Link>
            <Link
              href="/r/cal-com-preset"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 font-mono text-[15px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              cal.com
            </Link>
            <Link
              href="/r/posthog-com-preset"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 font-mono text-[15px] text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              posthog.com
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              Sign up
            </Link>
            <a
              href={BMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-tag border-2 border-paper/30 bg-ink px-3 py-1 text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:border-sun roast-focus-ring"
            >
              <CoffeeMark size={18} />
              <span>Buy me a coffee</span>
            </a>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 text-[16px] text-paper/80 sm:flex-row sm:items-center">
          <p>Built by Nihar · Four pillars, zero fluff.</p>
          <p className="font-mono text-[14px] text-sun">
            BURNT &lt;50 · RAW 50–69 · MEDIUM 70–84 · GOLDEN 85+
          </p>
        </div>
      </div>
    </footer>
  );
}
