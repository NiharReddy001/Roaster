import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { getDoneness } from "@/components/ui/doneness";
import type { AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { getServerAccountUser } from "@/lib/serverAccount";

export const metadata: Metadata = {
  title: "Roaster — Brutally Honest Landing Page Audits",
  description:
    "Paste any SaaS URL. Roaster scrapes live copy, scores four conversion pillars, and writes publish-ready hero rewrites — zero fluff.",
};

interface HomePageProps {
  searchParams: Promise<{ preset?: string; url?: string; demo?: string }>;
}

const SAMPLE_PILLS = [
  { label: "Resend · 78", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", score: 74, slug: "posthog-com-preset" },
] as const;

const DOSSIER_BARS = [
  { name: "5-Second Clarity", score: 70 },
  { name: "Value Specificity", score: 64 },
  { name: "CTA Friction", score: 72 },
  { name: "Trust Signals", score: 66 },
] as const;

const RUBRIC_CARDS = [
  {
    code: "01 · 5-SECOND CLARITY (30%)",
    title: "Can strangers decode your offer before scrolling?",
    body: "Can a first-time visitor name what you sell, who it's for, and why it matters within five seconds?",
  },
  {
    code: "02 · VALUE SPECIFICITY (25%)",
    title: "Concrete mechanisms and numbers over vague claims.",
    body: "Specific workflows, real metrics, and clear differentiators instead of generic positioning buzzwords.",
  },
  {
    code: "03 · CTA FRICTION (25%)",
    title: "One clear next step with zero guesswork.",
    body: "Action-specific button copy that tells visitors what happens next — never five competing 'Get Started' links.",
  },
  {
    code: "04 · TRUST SIGNALS (20%)",
    title: "Proof, logos, and risk reversal near bold claims.",
    body: "Recognizable customer logos, usage numbers, compliance posture, and transparent pricing that unblock the click.",
  },
] as const;

const SAMPLE_TEARDOWNS = [
  {
    domain: "resend.com",
    slug: "resend-com-preset",
    score: 78,
    summary:
      "Crisp developer positioning and strong engineering logos, held back by a generic 'Get Started' primary CTA.",
  },
  {
    domain: "cal.com",
    slug: "cal-com-preset",
    score: 68,
    summary:
      "Broad 'for everyone' headline dilutes its strongest technical differentiators: open-source self-hosting and API control.",
  },
  {
    domain: "posthog.com",
    slug: "posthog-com-preset",
    score: 74,
    summary:
      "Concrete free-tier event numbers remove pricing friction, while the H1 hides the core analytics and replay suite.",
  },
] as const;

const TICKER_COPY =
  "4-PILLAR CONVERSION RUBRIC · 5-SECOND CLARITY · VALUE SPECIFICITY · CTA FRICTION · TRUST SIGNALS · LIVE HERO REWRITES · 1 FREE DEMO ROAST PER IP · 5 FREE STARTER ROASTS";

function LandingShell({
  initialUser,
}: {
  initialUser: AccountUser | null | undefined;
}) {
  return (
    <div className="overflow-x-clip">
        {/* Section 1 — Hero */}
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-6xl px-6 pt-8 pb-10 md:pt-11 md:pb-14"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left 7 cols */}
            <div className="min-w-0 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-[2px] border-2 border-[#111111] bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-[#E84828]"
                />
                <span>CONVERSION TEARDOWN ENGINE · LIVE IN 30S</span>
              </div>

              <h1
                id="hero-heading"
                data-anim="hero-headline"
                className="mt-4 font-display text-[clamp(46px,6.4vw,80px)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#111111]"
              >
                Find out why your landing page leaks signups.
              </h1>

              <p className="mt-4 max-w-xl text-[18px] font-medium leading-[1.6] text-[#111111]">
                Paste any SaaS URL. Roaster scrapes live copy, scores four
                conversion pillars, and writes publish-ready hero rewrites —
                zero fluff.
              </p>

              {/* Primary CTA Row */}
              <div className="mt-5 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {initialUser ? (
                  <>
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
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>

                    <Link
                      href="/r/resend-com-preset"
                      prefetch={true}
                      className={buttonStyles({
                        variant: "secondary",
                        size: "lg",
                        className: "w-full rounded-[4px] sm:w-auto",
                      })}
                    >
                      <span>View sample teardown</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/demo"
                      prefetch={true}
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                        className: "w-full rounded-[4px] sm:w-auto",
                      })}
                    >
                      <span>Try free demo</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>

                    <Link
                      href="/signup"
                      prefetch={true}
                      className={buttonStyles({
                        variant: "secondary",
                        size: "lg",
                        className: "w-full rounded-[4px] sm:w-auto",
                      })}
                    >
                      <span>Get 5 free roasts</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Single Clean Instant Samples Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[13px] font-bold uppercase tracking-wider text-[#111111]">
                  Instant samples:
                </span>
                {SAMPLE_PILLS.map((sample) => {
                  const doneness = getDoneness(sample.score);
                  return (
                    <Link
                      key={sample.slug}
                      href={`/r/${sample.slug}`}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-tag border-2 border-ink bg-card/85 px-3 py-1 font-mono text-[13px] font-bold text-ink shadow-none transition-colors duration-100 hover:bg-card roast-focus-ring"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-3 w-3 shrink-0 rounded-[2px] border border-[#111111]",
                          doneness.squareFillClass
                        )}
                      />
                      <span>{sample.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right 5 cols: Sample Audit Dossier Card */}
            <div className="min-w-0 lg:col-span-5">
              <div
                data-anim="hero-card"
                className="rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)] overflow-hidden lg:-rotate-[1.5deg]"
              >
                <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2 font-mono text-xs font-bold text-paper">
                  <span>SAMPLE TEARDOWN</span>
                  <span>cal.com</span>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.045em] text-ink tabular-nums">
                        68
                      </span>
                      <span className="font-mono text-[15px] font-bold text-ink">
                        / 100
                      </span>
                    </div>

                    <span className="inline-flex -rotate-[4deg] items-center rounded-tag border-2 border-ink bg-heat-raw-bg px-3 py-1 font-display text-[13px] font-extrabold uppercase tracking-[0.06em] text-heat-raw-fg">
                      RAW
                    </span>
                  </div>

                  {/* Four Horizontal Score Bars */}
                  <div className="space-y-3">
                    {DOSSIER_BARS.map((pillar) => (
                      <div key={pillar.name} className="space-y-1">
                        <div className="flex items-center justify-between font-mono text-[13px] font-bold text-ink">
                          <span>{pillar.name}</span>
                          <span>{pillar.score}/100</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-tag border-2 border-ink bg-paper">
                          <div
                            style={{ width: `${pillar.score}%` }}
                            className={cn(
                              "h-full border-r-2 border-ink",
                              pillar.score < 65
                                ? "bg-heat-raw-bg"
                                : "bg-heat-medium-bg"
                            )}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Compact Before -> After Copy Snippet */}
                  <div className="space-y-2 border-t-2 border-[#111111] pt-3">
                    <div className="flex items-center justify-between font-mono text-[12px] font-bold uppercase tracking-wider text-[#111111]">
                      <span>BEFORE → AFTER HERO</span>
                      <span className="text-ember">REWRITE</span>
                    </div>
                    <p className="font-sans text-[14px] text-[#111111] line-through decoration-ember decoration-2">
                      &ldquo;Scheduling infrastructure for everyone.&rdquo;
                    </p>
                    <p className="rounded-[2px] border-2 border-[#111111] bg-sun px-2.5 py-1.5 font-sans text-[15px] font-bold leading-[1.35] text-[#111111]">
                      &ldquo;Open-source scheduling API you can embed or
                      self-host.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Editorial Ticker Strip */}
        <div
          aria-label="Roaster capabilities"
          className="w-full overflow-hidden border-y-2 border-[#111111] bg-[#111111] py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#FAF5EB]"
        >
          <div data-anim="ticker" className="flex w-max items-center whitespace-nowrap">
            <span className="px-6">{TICKER_COPY}</span>
            <span aria-hidden="true" className="px-6">
              {TICKER_COPY}
            </span>
          </div>
        </div>

        {/* Section 3 — Methodology (Asymmetric Editorial Grid — breaks 2x2 uniformity) */}
        <section
          id="methodology"
          aria-labelledby="methodology-heading"
          className="mx-auto max-w-6xl px-6 py-16 md:py-20"
        >
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center rounded-tag border-2 border-ink bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              THE RUBRIC
            </span>
            <h2
              id="methodology-heading"
              className="font-display text-[clamp(36px,5.2vw,60px)] font-extrabold leading-[0.98] tracking-[-0.038em] text-ink"
            >
              The 4-pillar rubric.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {RUBRIC_CARDS.map((card, index) => {
              const isLead = index === 0;
              const spanClass =
                index === 0
                  ? "lg:col-span-7"
                  : index === 1
                    ? "lg:col-span-5 lg:mt-6"
                    : index === 2
                      ? "lg:col-span-5"
                      : "lg:col-span-7 lg:-mt-2";

              return (
                <article
                  key={card.code}
                  data-anim="rubric-card"
                  className={cn(
                    "flex flex-col justify-between rounded-card border-2 border-ink p-6 sm:p-7",
                    spanClass,
                    isLead
                      ? "bg-card shadow-[var(--shadow-tier-primary)] sm:p-8"
                      : "bg-paper shadow-none"
                  )}
                >
                  <div>
                    <span
                      className={cn(
                        "inline-flex rounded-tag border border-ink px-2.5 py-1 font-mono text-[12px] font-bold uppercase tracking-wider text-ink",
                        isLead ? "bg-sun" : "bg-card"
                      )}
                    >
                      {card.code}
                    </span>
                    <h3
                      className={cn(
                        "mt-4 font-display font-extrabold leading-[1.12] tracking-[-0.025em] text-ink",
                        isLead
                          ? "text-[26px] sm:text-[30px]"
                          : "text-[22px] sm:text-[24px]"
                      )}
                    >
                      {card.title}
                    </h3>
                    <p className="mt-3 text-[16px] leading-[1.6] text-ink">
                      {card.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 4 — Recent Sample Teardowns */}
        <section
          aria-labelledby="samples-heading"
          className="mx-auto max-w-6xl border-t-2 border-ink px-6 py-14"
        >
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-tag border-2 border-ink bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              LIVE EXAMPLES
            </span>
            <h2
              id="samples-heading"
              className="font-display text-[clamp(34px,5vw,56px)] font-extrabold leading-[1.0] tracking-[-0.035em] text-ink"
            >
              Recent sample teardowns.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SAMPLE_TEARDOWNS.map((item) => {
              const doneness = getDoneness(item.score);
              return (
                <Link
                  key={item.slug}
                  href={`/r/${item.slug}`}
                  data-anim="teardown-card"
                  className="flex flex-col overflow-hidden rounded-card border-2 border-ink bg-card shadow-none transition-colors duration-100 hover:bg-tint/40 roast-focus-ring"
                >
                  <div
                    aria-hidden="true"
                    className={cn("h-1 w-full", doneness.barFillClass)}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-2 border-b-2 border-ink/20 pb-4">
                        <span className="min-w-0 truncate pt-1 font-mono text-[15px] font-bold text-ink">
                          {item.domain}
                        </span>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <span
                            className={cn(
                              "inline-flex shrink-0 -rotate-[2deg] items-center whitespace-nowrap rounded-tag border-2 px-2.5 py-1 font-mono text-[13px] font-bold tabular-nums",
                              doneness.numeralChipClass
                            )}
                          >
                            {item.score} / 100
                          </span>
                          <span
                            className={cn(
                              "inline-flex -rotate-[3deg] items-center rounded-tag border-2 px-2 py-0.5 font-display text-[11px] font-extrabold uppercase leading-none tracking-[0.06em]",
                              doneness.solidClass
                            )}
                          >
                            {doneness.label}
                          </span>
                        </div>
                      </div>

                      <p className="mt-4 text-[16px] leading-[1.6] text-ink">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 font-mono text-[14px] font-bold text-ink underline decoration-2 underline-offset-4">
                      <span>Read full teardown</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section 5 — Final Conversion Band */}
        <section
          aria-label="Start your landing page roast"
          className="mx-auto max-w-6xl px-6 pb-20"
        >
          <div className="rounded-card border-2 border-ink bg-ink p-8 text-paper shadow-[6px_6px_0_0_var(--color-heat-raw-bg)] md:p-12">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <h2 className="font-display text-[clamp(30px,4.5vw,48px)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#FAF5EB]">
                  Ready to see what your visitors actually read?
                </h2>
                <p className="text-[17px] leading-[1.6] text-[#FAF5EB]/85">
                  Run 1 live teardown free in Demo Mode, or sign in with Google
                  for 5 saved Starter roasts.
                </p>
              </div>

              <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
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
                      className="h-4 w-4 stroke-[2.5]"
                    />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/demo"
                      prefetch={true}
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                        className: "w-full rounded-[4px] sm:w-auto",
                      })}
                    >
                      <span>Try free demo</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>

                    <Link
                      href="/signup"
                      prefetch={true}
                      className={buttonStyles({
                        variant: "sun",
                        size: "lg",
                        className: "w-full rounded-[4px] sm:w-auto",
                      })}
                    >
                      <span>Start free (5 roasts)</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
    </div>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const [{ preset, url, demo }, user] = await Promise.all([
    searchParams,
    getServerAccountUser(),
  ]);

  if (preset) {
    redirect(`/r/${encodeURIComponent(preset)}`);
  }

  if (url) {
    const encoded = encodeURIComponent(url);
    redirect(user ? `/dashboard?url=${encoded}` : `/demo?url=${encoded}`);
  }

  if (demo === "1") {
    redirect(user ? "/dashboard" : "/demo");
  }

  return <LandingShell initialUser={user} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<LandingShell initialUser={undefined} />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
