import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { RevealScale } from "@/components/ui/MotionPrimitives";
import type { AccountUser } from "@/lib/account";
import {
  FREE_DEMO_LIMIT_COPY,
  STARTER_ROASTS_COUNT,
} from "@/lib/scoring-metadata";

interface HomeClosingCtaProps {
  initialUser: AccountUser | null | undefined;
}

export function HomeClosingCta({ initialUser }: HomeClosingCtaProps) {
  return (
    <section
      aria-label="Start your landing page roast"
      className="mx-auto max-w-6xl px-6 pb-8 pt-1 md:pb-16 md:pt-2"
    >
      <RevealScale className="rounded-card border-2 border-ink bg-ink p-5 text-paper shadow-[6px_6px_0_0_var(--color-heat-raw-bg)] md:p-10">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-[clamp(26px,4.2vw,44px)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#FAF5EB]">
              Still scrolling? Your visitors already bounced.
            </h2>
            <p className="text-[16px] leading-[1.55] text-[#FAF5EB]/85">
              Run {FREE_DEMO_LIMIT_COPY} right now — no account needed. Or grab
              a free Starter account for {STARTER_ROASTS_COUNT} saved roasts and
              full report history. Sign in with Google or email.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            {initialUser ? (
              <Link
                href="/dashboard"
                prefetch={true}
                className={buttonStyles({
                  variant: "primary",
                  size: "lg",
                  className: "w-full rounded-[4px] sm:w-auto",
                })}
              >
                <span>Open Dashboard</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </Link>
            ) : (
              <>
                <Link
                  href="#roast"
                  className={buttonStyles({
                    variant: "primary",
                    size: "lg",
                    className: "w-full rounded-[4px] sm:w-auto",
                  })}
                >
                  <span>Roast my page free</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  />
                </Link>

                <Link
                  href="/#samples"
                  className={buttonStyles({
                    variant: "ghost",
                    size: "lg",
                    className:
                      "w-full rounded-[4px] border-2 border-[#FAF5EB] bg-transparent text-[#FAF5EB] hover:bg-[#FAF5EB] hover:text-ink hover:border-[#FAF5EB] sm:w-auto",
                  })}
                >
                  <span>Browse sample teardowns</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </RevealScale>
    </section>
  );
}
