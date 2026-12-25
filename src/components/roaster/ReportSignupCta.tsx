import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { RevealScale } from "@/components/ui/MotionPrimitives";
import { STARTER_OFFER } from "@/lib/scoring";

export interface ReportSignupCtaProps {
  isAuthenticated: boolean;
}

export function ReportSignupCta({ isAuthenticated }: ReportSignupCtaProps) {
  if (isAuthenticated) {
    return null;
  }

  return (
    <section aria-label="Create a free Roaster account">
      <RevealScale className="rounded-card border-2 border-ink bg-ink p-6 text-paper shadow-[6px_6px_0_0_var(--color-heat-raw-bg)] sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-display text-[clamp(24px,3.2vw,34px)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#FAF5EB]">
              {STARTER_OFFER.heading}
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#FAF5EB]/85 sm:text-[17px]">
              {STARTER_OFFER.subcopy}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/signup"
              prefetch={true}
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full rounded-[4px] sm:w-auto",
              })}
            >
              <span>{STARTER_OFFER.ctaLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              />
            </Link>

            <Link
              href="/login"
              prefetch={true}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border-2 border-[#FAF5EB]/45 px-5 py-2.5 font-sans text-[16px] font-bold text-[#FAF5EB] underline decoration-2 underline-offset-4 transition-colors duration-100 hover:border-sun hover:text-sun roast-focus-ring"
            >
              Log in
            </Link>
          </div>
        </div>
      </RevealScale>
    </section>
  );
}
