"use client";

import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { Card, type CardSurface } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Section } from "@/components/ui/Section";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import type { AccountUser } from "@/lib/account";
import { cn } from "@/lib/cn";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { SpecimenCard } from "./SpecimenCard";

const SAMPLE_PILLS = [
  { label: "Resend · 78", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", score: 74, slug: "posthog-com-preset" },
] as const;

const RUBRIC_PILLARS = [
  {
    index: "01",
    name: "5-Second Clarity",
    weight: "25%",
    spanClass: "lg:col-span-7",
    pass: "States what the product is and who it serves within one glance.",
    fail: "Vague slogans, clever wordplay, or internal category jargon.",
  },
  {
    index: "02",
    name: "Value Specificity",
    weight: "25%",
    spanClass: "lg:col-span-5",
    pass: "Concrete mechanisms, workflows, or verified operational metrics.",
    fail: "Generic filler like 'all-in-one', 'next-gen', or 'seamless'.",
  },
  {
    index: "03",
    name: "CTA Friction",
    weight: "25%",
    spanClass: "lg:col-span-5",
    pass: "Names the exact next step and reduces signup ambiguity.",
    fail: "Blind labels like 'Get Started' with competing primary buttons.",
  },
  {
    index: "04",
    name: "Trust Signals",
    weight: "25%",
    spanClass: "lg:col-span-7",
    pass: "Recognizable customer logos, security posture, or tier transparency.",
    fail: "Zero proof, usage numbers, or credibility anchors above the fold.",
  },
] as const;

const RUBRIC_ROWS = [
  RUBRIC_PILLARS.slice(0, 2),
  RUBRIC_PILLARS.slice(2, 4),
] as const;

const SAMPLE_TEARDOWNS: ReadonlyArray<{
  domain: string;
  slug: string;
  score: number;
  surface: CardSurface;
  takeaway: string;
}> = [
  {
    domain: "resend.com",
    slug: "resend-com-preset",
    score: 78,
    surface: "card",
    takeaway:
      "Crisp three-word developer positioning and strong engineering logos, held back by a generic 'Get Started' primary CTA.",
  },
  {
    domain: "cal.com",
    slug: "cal-com-preset",
    score: 68,
    surface: "sun",
    takeaway:
      "Broad 'for everyone' headline dilutes its strongest technical differentiators: open-source self-hosting and API control.",
  },
  {
    domain: "posthog.com",
    slug: "posthog-com-preset",
    score: 74,
    surface: "paper",
    takeaway:
      "Concrete free-tier event numbers remove pricing friction, while the H1 hides the core analytics and replay product suite.",
  },
];

const TICKER_ITEMS = [
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
] as const;

interface RoasterLandingProps {
  initialUser?: AccountUser | null;
}

export function RoasterLanding({ initialUser }: RoasterLandingProps) {
  const [heroTilt, setHeroTilt] = useState(0);

  function handleHeroPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) {
      return;
    }
    const normalized = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    setHeroTilt(Number((normalized * 1.5).toFixed(2)));
  }

  function handleHeroPointerLeave() {
    setHeroTilt(0);
  }

  const remaining = initialUser
    ? Math.max(0, initialUser.maxAudits - initialUser.auditsUsed)
    : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="home" initialUser={initialUser} />

      <main className="relative z-10 flex-1 overflow-x-clip">
        {/* Section 2: 7.5/4.5 Split Hero on Warm Paper + 8% Ink Dot Grid */}
        <section
          aria-label="Roaster overview"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="roast-dot-grid relative w-full py-8 sm:py-10 lg:pt-12 lg:pb-16"
        >
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,7.5fr)_minmax(0,4.5fr)] lg:gap-10">
            {/* Left 7.5fr: Headline, Subhead, Action CTAs, Instant Samples */}
            <div className="min-w-0">
              <h1
                data-anim="hero-headline"
                className="font-display text-[clamp(44px,5.5vw,82px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink [text-wrap:balance] sm:[text-wrap:initial]"
              >
                <span className="block sm:whitespace-nowrap">
                  Find out why
                </span>
                <span className="block sm:whitespace-nowrap">
                  visitors bounce{"\u00A0"}in
                </span>
                <span className="mt-1 block sm:whitespace-nowrap">
                  <span className="relative inline-block px-3 py-0.5">
                    <span
                      aria-hidden="true"
                      data-anim="hero-marker"
                      className="roast-marker-wipe pointer-events-none absolute inset-0 -skew-x-6 border-2 border-ink bg-sun shadow-button"
                    />
                    <span className="relative z-10">five seconds.</span>
                  </span>
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-[20px] font-medium leading-[1.55] text-ink">
                Paste any SaaS URL. We scrape your live hero, score clarity,
                specificity, CTA friction, and trust—and write three
                higher-converting alternatives.
              </p>

              {/* Primary Navigation CTAs replacing wide-open input */}
              <div
                data-anim="url-form"
                className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center"
              >
                {initialUser ? (
                  <>
                    <Link
                      href="/dashboard"
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                        className: "w-full sm:w-auto",
                      })}
                    >
                      <span>Open Dashboard &amp; Roast</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>

                    <span
                      className={cn(
                        "inline-flex min-h-[52px] items-center justify-center rounded-control border-2 border-ink px-4 font-mono text-[14px] font-bold text-ink shadow-button",
                        remaining === 0 ? "bg-ember" : "bg-sun"
                      )}
                    >
                      {remaining}/{initialUser.maxAudits} ROASTS LEFT
                    </span>
                  </>
                ) : (
                  <>
                    <Link
                      href="/demo"
                      className={buttonStyles({
                        variant: "primary",
                        size: "lg",
                        className: "w-full sm:w-auto",
                      })}
                    >
                      <Sparkles
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                      <span>Try free demo</span>
                    </Link>

                    <Link
                      href="/signup"
                      className={buttonStyles({
                        variant: "sun",
                        size: "lg",
                        className: "w-full sm:w-auto",
                      })}
                    >
                      <span>Sign up for 5 roasts</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 stroke-[2.5]"
                      />
                    </Link>

                    <Link
                      href="/login"
                      className={buttonStyles({
                        variant: "secondary",
                        size: "lg",
                        className: "w-full sm:w-auto",
                      })}
                    >
                      <span>Log in</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Instant Sample Audits Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="font-sans text-[16px] font-bold text-ink">
                  Instant samples:
                </span>
                {SAMPLE_PILLS.map((sample) => {
                  const doneness = getDoneness(sample.score);
                  return (
                    <Link
                      key={sample.slug}
                      href={`/r/${sample.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-tag border-2 border-ink bg-card px-3.5 py-1.5 font-mono text-[14px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 rounded-[3px] border-2 border-ink",
                          doneness.squareFillClass
                        )}
                      />
                      <span>{sample.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right 4.5fr: Interactive Specimen Card */}
            <div className="min-w-0">
              <SpecimenCard tiltDeg={heroTilt} />
            </div>
          </div>
        </section>

        {/* Section 3: Ink / Sun Ticker Band */}
        <div
          aria-label="Recent audit scores"
          className="w-full overflow-hidden border-y-2 border-ink bg-ink py-4"
        >
          <div
            data-anim="ticker"
            className="flex w-max items-center whitespace-nowrap font-mono text-[15px] font-bold tracking-[0.08em] text-sun sm:text-[16px]"
          >
            <div className="flex shrink-0 items-center">
              {TICKER_ITEMS.map((item, idx) => (
                <span key={`a-${idx}`} className="inline-flex items-center">
                  <span className="px-5">{item}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 bg-ember"
                  />
                </span>
              ))}
            </div>
            <div aria-hidden="true" className="flex shrink-0 items-center">
              {TICKER_ITEMS.map((item, idx) => (
                <span key={`b-${idx}`} className="inline-flex items-center">
                  <span className="px-5">{item}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 bg-ember"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: The 4-Pillar Rubric (Full Sun-Yellow Background, Asymmetric 2x2) */}
        <Section
          id="how-it-works"
          bg="sun"
          borderY
          className="border-t-0"
          aria-label="The 4-pillar rubric"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
              The 4-pillar rubric
            </h2>
            <p className="mt-4 text-[18px] font-medium leading-[1.6] text-ink">
              Every URL is evaluated strictly against above-the-fold HTML and
              visible copy across four equally weighted fundamentals.
            </p>
          </div>

          <div className="mt-12 space-y-6">
            {RUBRIC_ROWS.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto_auto] lg:items-stretch"
              >
                {row.map((pillar) => (
                  <Card
                    key={pillar.index}
                    surface="card"
                    data-anim="rubric-card"
                    className={cn(
                      "grid grid-cols-1 content-start p-6 sm:p-8 lg:row-span-4 lg:grid-rows-subgrid",
                      pillar.spanClass
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[64px]">
                        {pillar.index}
                      </span>
                      <Tag tone="paper" className="font-mono text-[13px]">
                        {pillar.weight}
                      </Tag>
                    </div>

                    <h3 className="mt-4 self-start font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[28px]">
                      {pillar.name}
                    </h3>

                    <div className="mt-6 flex items-start gap-3 border-t-2 border-ink pt-5 text-[16px] leading-[1.6] sm:text-[17px]">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-tag border-2 border-ink bg-mint text-ink"
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                      <p className="text-ink">
                        <span className="font-bold">Pass:</span> {pillar.pass}
                      </p>
                    </div>

                    <div className="mt-4 flex items-start gap-3 text-[16px] leading-[1.6] sm:text-[17px]">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-tag border-2 border-ink bg-ember text-ink"
                      >
                        <X className="h-4 w-4 stroke-[3]" />
                      </span>
                      <p className="text-ink">
                        <span className="font-bold">Fail:</span> {pillar.fail}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            ))}
          </div>
        </Section>

        {/* Section 5: Recent Sample Teardowns */}
        <Section bg="paper" aria-label="Recent sample teardowns">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
                Recent sample teardowns
              </h2>
              <p className="mt-3 max-w-2xl text-[18px] font-medium leading-[1.6] text-ink">
                Explore complete four-pillar scoring breakdowns and
                ready-to-ship hero rewrites.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {SAMPLE_TEARDOWNS.map((item) => {
              const doneness = getDoneness(item.score);
              return (
                <Link
                  key={item.slug}
                  href={`/r/${item.slug}`}
                  className="block rounded-card roast-focus-ring"
                >
                  <Card
                    surface={item.surface}
                    interactive
                    data-anim="teardown-card"
                    className="flex h-full flex-col justify-between p-6 sm:p-7"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          data-anim="score-number"
                          className={cn(
                            "inline-flex items-baseline rounded-tag border-2 px-3 py-1.5 font-display text-[72px] font-extrabold leading-[0.9] tracking-[-0.04em] tabular-nums shadow-button",
                            doneness.numeralChipClass
                          )}
                        >
                          {item.score}
                        </span>

                        <Stamp score={item.score} size="sm" />
                      </div>

                      <p className="mt-6 font-mono text-[15px] font-bold text-ink">
                        {item.domain}
                      </p>

                      <div className="mt-3">
                        <ScoreBar
                          score={item.score}
                          height={12}
                          trackBg={item.surface === "paper" ? "card" : "paper"}
                        />
                      </div>

                      <p className="mt-5 line-clamp-2 text-[17px] leading-[1.6] text-ink">
                        {item.takeaway}
                      </p>
                    </div>

                    <div className="mt-6 border-t-2 border-ink pt-4">
                      <span className="inline-flex items-center gap-2 font-sans text-[17px] font-bold text-ink underline decoration-2 underline-offset-4">
                        <span>Read teardown</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 stroke-[2.5]"
                        />
                      </span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </Section>

        {/* Section 6: Full Ember Closing CTA */}
        <Section
          bg="ember"
          borderY
          className="border-b-0"
          aria-label="Start a landing page roast"
        >
          <div className="mx-auto max-w-3xl text-left lg:text-center">
            <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
              Paste a URL. Get roasted.
            </h2>
            <p className="mt-4 text-[18px] font-medium leading-[1.6] text-ink lg:mx-auto lg:max-w-xl">
              See exactly what visitors misunderstand in the first five seconds
              and copy three grounded hero rewrites.
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              {initialUser ? (
                <Link
                  href="/dashboard"
                  className={buttonStyles({
                    variant: "sun",
                    size: "lg",
                    className: "w-full sm:w-auto",
                  })}
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 stroke-[2.5]"
                  />
                </Link>
              ) : (
                <>
                  <Link
                    href="/demo"
                    className={buttonStyles({
                      variant: "sun",
                      size: "lg",
                      className: "w-full sm:w-auto",
                    })}
                  >
                    <Sparkles
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                    <span>Try free demo (1/IP)</span>
                  </Link>
                  <Link
                    href="/signup"
                    className={buttonStyles({
                      variant: "secondary",
                      size: "lg",
                      className: "w-full sm:w-auto",
                    })}
                  >
                    <span>Sign up for 5 free roasts</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 stroke-[2.5]"
                    />
                  </Link>
                </>
              )}
            </div>
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
