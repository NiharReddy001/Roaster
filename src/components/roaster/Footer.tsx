"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";
import {
  SCORE_BANDS,
  type ScoreBandDefinition,
} from "@/lib/scoring-metadata";
import { useAccount } from "./AccountProvider";
import { BrandMark } from "./Navbar";

function formatBandRange(band: ScoreBandDefinition): string {
  if (band.maxScore === 100) {
    return `${band.label} ≥${band.minScore}`;
  }
  if (band.minScore === 0) {
    return `${band.label} <${band.maxScore + 1}`;
  }
  return `${band.label} ${band.minScore}–${band.maxScore}`;
}

const PRODUCT_LINKS = [
  { href: "/#samples", label: "Sample roasts" },
  { href: "/#methodology", label: "Scoring rubric" },
  { href: "/#roast", label: "Try a live roast" },
] as const;

const SAMPLE_LINKS = [
  { href: "/r/resend-com-preset", label: "Resend teardown" },
  { href: "/r/cal-com-preset", label: "Cal.com teardown" },
  { href: "/r/posthog-com-preset", label: "PostHog teardown" },
] as const;

const FOOTER_LINK_CLASS =
  "group inline-flex min-h-[36px] items-center rounded-[2px] text-[15px] font-medium text-paper no-underline transition-colors duration-150 ease-out hover:text-sun focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun";

const FOOTER_UNDERLINE_CLASS =
  "relative after:absolute after:-bottom-0.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-sun after:transition-transform after:duration-200 after:ease-out group-hover:after:scale-x-100 motion-reduce:after:transition-none";

const FOOTER_HEADING_CLASS =
  "font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-sun";

function FooterAccountLinks({ pathname }: { pathname: string }) {
  const { user } = useAccount();

  if (user) {
    return (
      <ul className="mt-2.5 flex flex-col gap-1">
        {pathname !== "/dashboard" ? (
          <li>
            <Link href="/dashboard" prefetch={true} className={FOOTER_LINK_CLASS}>
              <span className={FOOTER_UNDERLINE_CLASS}>Dashboard</span>
            </Link>
          </li>
        ) : null}
        <li>
          <button
            type="button"
            onClick={() => void signOut({ callbackUrl: "/" })}
            className={cn(FOOTER_LINK_CLASS, "cursor-pointer")}
          >
            <span className={FOOTER_UNDERLINE_CLASS}>Log out</span>
          </button>
        </li>
      </ul>
    );
  }

  return (
    <ul className="mt-2.5 flex flex-col gap-1">
      {pathname !== "/login" ? (
        <li>
          <Link href="/login" prefetch={true} className={FOOTER_LINK_CLASS}>
            <span className={FOOTER_UNDERLINE_CLASS}>Log in</span>
          </Link>
        </li>
      ) : null}
      {pathname !== "/signup" ? (
        <li>
          <Link href="/signup" prefetch={true} className={FOOTER_LINK_CLASS}>
            <span className={FOOTER_UNDERLINE_CLASS}>Sign up</span>
          </Link>
        </li>
      ) : null}
    </ul>
  );
}

function FooterAccountBridge() {
  const pathname = usePathname();
  return <FooterAccountLinks pathname={pathname} />;
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t-2 border-[#111111] bg-[#111111] py-14 text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6">
        <div className="grid grid-cols-1 gap-10 border-b-2 border-paper/20 pb-10 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-3 lg:col-span-5">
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
            <p className="max-w-sm text-[16px] leading-[1.55] text-paper/85">
              Blunt landing-page audits with paste-ready hero rewrites.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            <div>
              <h2 className={FOOTER_HEADING_CLASS}>Product</h2>
              <ul className="mt-2.5 flex flex-col gap-1">
                {PRODUCT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      prefetch={true}
                      className={FOOTER_LINK_CLASS}
                    >
                      <span className={FOOTER_UNDERLINE_CLASS}>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className={FOOTER_HEADING_CLASS}>Samples</h2>
              <ul className="mt-2.5 flex flex-col gap-1">
                {SAMPLE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={true}
                      className={FOOTER_LINK_CLASS}
                    >
                      <span className={FOOTER_UNDERLINE_CLASS}>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className={FOOTER_HEADING_CLASS}>Account</h2>
              <Suspense fallback={<FooterAccountLinks pathname="/" />}>
                <FooterAccountBridge />
              </Suspense>
            </div>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 text-[15px] text-paper/80 lg:flex-row lg:items-center">
          <p>Built by Nihar · Four pillars, zero fluff.</p>
          <ul
            aria-label="Score bands legend"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[13px] text-sun"
          >
            {SCORE_BANDS.map((band) => (
              <li key={band.key} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-[2px]",
                    band.squareFillClassName,
                    band.key === "burnt" && "border border-heat-burnt-fg"
                  )}
                />
                <span>{formatBandRange(band)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
