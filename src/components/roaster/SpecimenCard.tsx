"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Card } from "@/components/ui/Card";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";

type SpecimenMode = "before" | "after";

export function SpecimenCard({ tiltDeg = 0 }: { tiltDeg?: number }) {
  const [mode, setMode] = useState<SpecimenMode>("before");
  const score = mode === "before" ? 68 : 91;

  return (
    <div className="roast-hero-card-enter relative px-3 py-4 sm:px-6">
      {/* Flat decorative shapes behind the hero card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-28 w-28 rounded-full border-2 border-ink bg-sun sm:h-32 sm:w-32"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-16 w-32 rounded-b-full border-2 border-ink bg-ember sm:h-20 sm:w-40"
      />

      <Card
        surface="card"
        data-anim="hero-card"
        style={{ "--hero-tilt": `${tiltDeg}deg` } as CSSProperties}
        className="roast-hero-card relative overflow-hidden transition-transform duration-150 ease-out motion-reduce:transition-none"
      >
        {/* Header Bar with Three Dots (ink, ember, sun) + Before/After Segmented Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper px-4 py-3">
          <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ink" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ember" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-sun" />
          </div>

          <span className="rounded-tag border-2 border-ink bg-card px-2.5 py-0.5 font-mono text-[13px] font-bold text-ink">
            cal.com
          </span>

          <div
            role="tablist"
            aria-label="Specimen comparison mode"
            className="flex items-center gap-1 rounded-control border-2 border-ink bg-card p-1"
          >
            {(["before", "after"] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab)}
                  className={cn(
                    "min-h-[36px] cursor-pointer rounded-tag px-3 font-sans text-[14px] font-bold capitalize transition-colors duration-150 roast-focus-ring",
                    active
                      ? "bg-ink text-paper"
                      : "bg-transparent text-ink hover:bg-sun"
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Score + Stamp Strip */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink bg-card px-5 py-3">
          <div className="flex items-baseline gap-2">
            <span
              data-anim="score-number"
              className="font-display text-[64px] font-extrabold leading-none tracking-[-0.04em] text-ink tabular-nums"
            >
              {score}
            </span>
            <span className="font-mono text-[16px] font-bold text-ink">
              /100
            </span>
          </div>

          <Stamp
            score={score}
            variant="outline"
            rotate="6deg"
            size="md"
            withAnimHook
          />
        </div>

        {/* Before / After Body */}
        <div className="min-h-[200px] p-5">
          {mode === "before" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Tag tone="ember">BEFORE</Tag>
                <span className="font-sans text-[14px] font-bold uppercase tracking-[0.04em] text-ink">
                  Extracted hero
                </span>
              </div>

              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[26px]">
                “Scheduling infrastructure for everyone.”
              </h3>

              <p className="text-[16px] leading-[1.6] text-ink">
                Meet Cal.com, the event-juggling scheduler for teams,
                developers, and enterprises.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex min-h-[40px] items-center rounded-control border-2 border-ink bg-ember px-3.5 py-1.5 font-sans text-[16px] font-bold text-ink line-through decoration-ink decoration-[3px]">
                  Get started
                </span>
                <Tag tone="sun">Weak: Audience unclear</Tag>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Tag tone="mint">AFTER</Tag>
                <span className="font-sans text-[14px] font-bold uppercase tracking-[0.04em] text-ink">
                  Developer-direct rewrite
                </span>
              </div>

              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[26px]">
                Open-source scheduling API you can embed or self-host
              </h3>

              <p className="text-[16px] leading-[1.6] text-ink">
                Sync Google Calendar, Outlook, Zoom, and Stripe payments with
                full API control—free for individuals.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex min-h-[40px] items-center rounded-control border-2 border-ink bg-mint px-3.5 py-1.5 font-sans text-[16px] font-bold text-ink">
                  Claim your free link
                </span>
                <span className="inline-flex min-h-[40px] items-center rounded-control border-2 border-ink bg-paper px-3.5 py-1.5 font-sans text-[16px] font-bold text-ink">
                  Book a demo
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Link */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-paper px-5 py-3.5">
          <span className="font-mono text-[13px] font-semibold text-ink">
            4 pillars · 3 rewrites
          </span>
          <Link
            href="/r/cal-com-preset"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-tag px-1 font-sans text-[16px] font-bold text-ink underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-ember roast-focus-ring"
          >
            <span>Inspect Cal.com report</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
