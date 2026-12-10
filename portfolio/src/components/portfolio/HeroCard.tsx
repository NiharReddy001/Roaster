"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";

type Mode = "before" | "after";

export function HeroCard() {
  const [mode, setMode] = useState<Mode>("before");

  return (
    <div className="relative px-3 py-6 sm:px-6">
      {/* Decorative shapes behind the card (clear of nav border) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 right-0 h-28 w-28 rounded-full border-2 border-ink bg-sun sm:h-32 sm:w-32"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-16 w-32 rounded-b-full border-2 border-ink bg-ember sm:h-20 sm:w-40"
      />

      {/* Availability Stamp overlapping top-right corner edge of card */}
      <div className="relative z-20 -mb-1.5 flex justify-end pr-3">
        <Stamp
          data-anim="availability-stamp"
          tone="outline-ember"
          rotate="6deg"
          size="md"
        >
          AVAILABLE {SITE_PLACEHOLDERS.availableMonth}
        </Stamp>
      </div>

      <Card
        surface="card"
        data-anim="hero-card"
        className="roast-hero-card relative z-10 overflow-hidden"
      >
        {/* Header bar with 3 dots, mono "roaster" tag, and Before/After toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper px-4 pt-4 pb-3">
          <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ink" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-ember" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-sun" />
          </div>

          <span className="rounded-tag border-2 border-ink bg-card px-2.5 py-0.5 font-mono text-[13px] font-bold text-ink">
            roaster
          </span>

          <div
            role="tablist"
            aria-label="Roaster case preview mode"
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

        {/* Body */}
        <div className="min-h-[260px] p-5 sm:p-6">
          {mode === "before" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b-2 border-ink pb-3">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-[52px] font-extrabold leading-none tracking-[-0.04em] text-ink tabular-nums">
                    68
                  </span>
                  <span className="font-mono text-[15px] font-bold text-ink">
                    /100
                  </span>
                </div>
                <Stamp tone="outline-ember" size="sm">
                  RAW
                </Stamp>
              </div>

              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
                “Scheduling infrastructure for everyone.”
              </h3>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex min-h-[40px] items-center rounded-control border-2 border-ink bg-ember px-3.5 py-1.5 font-sans text-[16px] font-bold text-ink line-through decoration-ink decoration-[3px]">
                  Get started
                </span>
                <Tag tone="sun">WEAK: AUDIENCE UNCLEAR</Tag>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b-2 border-ink pb-3">
                <Tag tone="mint">AFTER</Tag>
                <span className="font-mono text-[13px] font-bold text-ink">
                  developer-direct rewrite
                </span>
              </div>

              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
                Open-source scheduling API you can embed or self-host
              </h3>

              <p className="text-[16px] leading-[1.55] text-ink">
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

        {/* Footer line */}
        <div className="border-t-2 border-ink bg-paper px-5 py-3">
          <p className="font-mono text-[13px] font-bold text-ink">
            Built by me. Case study below ↓
          </p>
        </div>
      </Card>
    </div>
  );
}
