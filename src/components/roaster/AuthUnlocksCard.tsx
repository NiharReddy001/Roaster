import { ArrowRight, CheckCircle2, History, Link2, Sparkles } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getScoreBand, STARTER_ROASTS_COUNT } from "@/lib/scoring-metadata";

const HISTORY_PREVIEW = [
  { domain: "resend.com", score: 78, slug: "resend-com-preset", tilt: "-rotate-[2deg]" },
  { domain: "cal.com", score: 68, slug: "cal-com-preset", tilt: "rotate-[2deg]" },
  { domain: "posthog.com", score: 74, slug: "posthog-com-preset", tilt: "-rotate-[3deg]" },
] as const;

export function AuthCardFallback({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  return (
    <div className="w-full max-w-[460px] overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]">
      <div className="border-b-2 border-[#111111] bg-sun px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
        {`STARTER ACCOUNT · ${STARTER_ROASTS_COUNT} FREE ROASTS`}
      </div>

      <div className="p-6 sm:p-7">
        <div className="space-y-1.5">
          <h1 className="font-display text-[30px] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[34px]">
            {isSignup ? "Create Starter account" : "Welcome back"}
          </h1>
          <p className="text-[16px] leading-[1.5] text-ink">
            {isSignup
              ? `Sign in with Google for instant access to ${STARTER_ROASTS_COUNT} free live roasts, or create an account with email and verify your address to unlock them. Save reports and revisit rewrites anytime.`
              : "Log in with Google or email to run roasts in your dashboard and view saved history."}
          </p>
        </div>

        <div className="mt-5">
          <div className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border-2 border-ink bg-card px-5 font-sans text-[17px] font-bold text-ink shadow-[2px_2px_0_0_#15110e]">
            <span>Continue with Google</span>
          </div>
        </div>

        <div className="my-5 flex items-center gap-3">
          <span className="h-0.5 flex-1 bg-ink" />
          <span className="font-mono text-[13px] font-bold uppercase text-ink">
            OR
          </span>
          <span className="h-0.5 flex-1 bg-ink" />
        </div>

        <div className="space-y-3.5">
          {isSignup ? (
            <div>
              <div className="h-5 w-16 rounded-[2px] bg-ink/15" />
              <div className="mt-1.5 h-[48px] w-full rounded-control border-2 border-ink bg-card" />
            </div>
          ) : null}
          <div>
            <div className="h-5 w-14 rounded-[2px] bg-ink/15" />
            <div className="mt-1.5 h-[48px] w-full rounded-control border-2 border-ink bg-card" />
          </div>
          <div>
            <div className="h-5 w-20 rounded-[2px] bg-ink/15" />
            <div className="mt-1.5 h-[48px] w-full rounded-control border-2 border-ink bg-card" />
          </div>
          <div className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-control border-2 border-ink bg-ember px-5 font-sans text-[17px] font-bold text-ink shadow-[var(--shadow-tier-cta)]">
            <span>{isSignup ? "Create Starter account" : "Log in"}</span>
          </div>
        </div>

        <p className="mt-5 border-t-2 border-[#111111] pt-4 text-[15px] text-ink">
          {isSignup ? "Already have an account? " : "New here? "}
          <span className="font-bold underline decoration-2 underline-offset-4">
            {isSignup ? "Log in" : "Create a free account"}
          </span>
        </p>
      </div>
    </div>
  );
}

export function AuthUnlocksCard() {
  return (
    <aside
      aria-label="What signing in unlocks"
      className="w-full overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)]"
    >
      <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-paper">
        <span>WHAT YOU UNLOCK</span>
        <span className="text-sun">FREE STARTER</span>
      </div>

      <div className="space-y-5 p-6">
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border-2 border-ink bg-sun text-ink">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <div>
              <p className="font-display text-[17px] font-extrabold leading-tight text-ink">
                {`${STARTER_ROASTS_COUNT} free live URL audits`}
              </p>
              <p className="mt-0.5 text-[14px] leading-snug text-ink/80">
                Scrape real landing pages, get 4-pillar scores, and 3 hero rewrites.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border-2 border-ink bg-mint text-ink">
              <History aria-hidden="true" className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <div>
              <p className="font-display text-[17px] font-extrabold leading-tight text-ink">
                Saved audit history
              </p>
              <p className="mt-0.5 text-[14px] leading-snug text-ink/80">
                Track every past teardown and revisit rewrites from your dashboard.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border-2 border-ink bg-paper text-ink">
              <Link2 aria-hidden="true" className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <div>
              <p className="font-display text-[17px] font-extrabold leading-tight text-ink">
                Shareable report links
              </p>
              <p className="mt-0.5 text-[14px] leading-snug text-ink/80">
                Send public read-only teardowns to founders, PMs, or clients.
              </p>
            </div>
          </li>
        </ul>

        {/* Mini Saved History Preview */}
        <div className="rounded-[8px] border-2 border-ink bg-paper p-3.5">
          <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
            <span>RECENT TEARDOWNS</span>
            <span className="inline-flex items-center gap-1 text-ink">
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700" />
              Saved
            </span>
          </div>

          <div className="space-y-2">
            {HISTORY_PREVIEW.map((item) => {
              const band = getScoreBand(item.score);
              return (
                <Link
                  key={item.slug}
                  href={`/r/${item.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-[6px] border-2 border-ink bg-card px-3 py-2 shadow-[2px_2px_0_0_#15110e] transition-all duration-150 ease-out hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0_0_#15110e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <span className="min-w-0 truncate font-mono text-[13px] font-bold text-ink">
                    {item.domain}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px] font-bold uppercase tabular-nums",
                        band.badgeClassName,
                        item.tilt
                      )}
                    >
                      {item.score} · {band.label}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-ink/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
