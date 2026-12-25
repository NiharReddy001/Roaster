import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getScoreBand, STATUS_LABELS } from "@/lib/scoring-metadata";

/**
 * Verified from preset definitions in `src/db/seed.ts` (avoiding direct import
 * because `seed.ts` executes `seed()` on module load).
 *
 * Each card pulls `overallScore`, `verdict`, and the `priorityPillarKey` pillar's
 * flagged `quote` and `fix`.
 */
const SAMPLE_TEARDOWNS = [
  {
    domain: "resend.com",
    slug: "resend-com-preset",
    score: 78,
    verdict:
      "Resend knows exactly who it's talking to, then fumbles the button. 'Get Started' tells nobody what happens next.",
    flaggedQuote: "Get Started",
    flaggedFix:
      "Replace 'Get Started' with 'Get free API key' and note no-card signup.",
  },
  {
    domain: "cal.com",
    slug: "cal-com-preset",
    score: 68,
    verdict:
      "Trying to talk to solo freelancers, developers, and Fortune 500s in seven words means nobody feels spoken to. Also, 'event-juggling' burns half the subhead on a pun.",
    flaggedQuote:
      "Meet Cal.com, the event-juggling scheduler for everyone. Focus on meeting, not making meetings.",
    flaggedFix:
      "Lead the subheadline with self-hosting, calendar sync, and API control.",
  },
  {
    domain: "posthog.com",
    slug: "posthog-com-preset",
    score: 74,
    verdict:
      "PostHog backs its free tier with real numbers, then hides the actual product behind a headline that sounds like an O'Reilly book title.",
    flaggedQuote: "How developers build successful products",
    flaggedFix:
      "Put 'Product analytics, session replay, and feature flags' into the H1.",
  },
] as const;

export function HomeSamplesSection() {
  return (
    <section
      id="samples"
      aria-labelledby="samples-heading"
      className="scroll-mt-24 mx-auto max-w-6xl px-6 py-6 md:py-14"
    >
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center rounded-tag border-2 border-ink bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
          SAMPLE TEARDOWNS
        </span>
        <h2
          id="samples-heading"
          className="scroll-mt-24 font-display text-[clamp(30px,4.6vw,50px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink"
        >
          See what a roast actually looks like.
        </h2>
        <p className="text-[16px] leading-[1.55] text-ink/90">
          Real pages, real scraped headlines, and the exact rewrites we&apos;d
          ship instead.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 items-stretch gap-3.5 md:mt-7 md:grid-cols-3 md:gap-5">
        {SAMPLE_TEARDOWNS.map((item) => {
          const band = getScoreBand(item.score);
          return (
            <Link
              key={item.slug}
              href={`/r/${item.slug}`}
              data-anim="teardown-card"
              className="group flex h-full flex-col justify-between rounded-card border-2 border-ink bg-card p-4 shadow-[2px_2px_0_0_#15110e] transition-all duration-150 ease-out hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0_0_#15110e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:p-5"
            >
              <div>
                {/* Top row: domain + band score pill */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
                  <span className="min-w-0 truncate font-mono text-[15px] font-bold text-ink">
                    {item.domain}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center whitespace-nowrap rounded-tag border-2 px-2 py-0.5 font-mono text-[12px] font-bold uppercase tracking-wide tabular-nums",
                      band.badgeClassName
                    )}
                  >
                    {item.score} · {band.label}
                  </span>
                </div>

                {/* Verdict summary from preset report */}
                <p className="mt-3 line-clamp-3 text-[15px] leading-[1.5] text-ink md:min-h-[4.5rem]">
                  {item.verdict}
                </p>

                {/* Quoted flagged line + fix */}
                <div className="mt-3 space-y-1.5 rounded-[4px] border border-ink/20 border-l-2 border-l-ink bg-paper px-3 py-2.5">
                  <div>
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                      {STATUS_LABELS.flagged}
                    </span>
                    <span className="line-clamp-2 font-mono text-[12px] leading-snug text-ink/90 md:min-h-[2.05rem]">
                      &ldquo;{item.flaggedQuote}&rdquo;
                    </span>
                  </div>
                  <p className="line-clamp-2 font-sans text-[13px] leading-snug text-ink md:min-h-[2.2rem]">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                      {STATUS_LABELS.fix}:{" "}
                    </span>
                    {item.flaggedFix}
                  </p>
                </div>
              </div>

              {/* Card footer */}
              <div className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-[13px] font-bold text-ink">
                <span className="underline decoration-2 underline-offset-4 group-hover:decoration-ember">
                  Read full teardown
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
