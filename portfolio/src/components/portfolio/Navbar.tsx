"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";

export function BrandFlame({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="6"
        className="fill-ink stroke-ink"
        strokeWidth="2"
      />
      <path
        d="M14.5 4.5L20 11.5L17.5 14L20.5 18.5L14 23.5L7.5 18.5L10.5 13L8.5 10.5L14.5 4.5Z"
        className="fill-ember"
      />
      <path
        d="M14 11L17 15.5L14 20.5L11 15.5L14 11Z"
        className="fill-sun"
      />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-paper">
      <Container className="flex min-h-[72px] items-center justify-between gap-4 py-2">
        <Link
          href="#top"
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-tag px-1 roast-focus-ring"
        >
          <BrandFlame />
          <span className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink sm:text-[24px]">
            {SITE_PLACEHOLDERS.name}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-control border-2 border-transparent px-3.5 font-sans text-[16px] font-bold text-ink transition-colors duration-150 hover:border-ink hover:bg-sun roast-focus-ring"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className={buttonStyles({
              variant: "primary",
              size: "md",
              className: "ml-1",
            })}
          >
            Book a call
          </a>
        </nav>

        {/* Mobile Simple Dropdown Trigger */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={buttonStyles({
            variant: "secondary",
            size: "md",
            className: "md:hidden",
          })}
        >
          <span>Menu</span>
          {mobileOpen ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          )}
        </button>
      </Container>

      {/* Mobile Full-Width Dropdown */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t-2 border-ink bg-paper px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] w-full items-center rounded-control border-2 border-ink bg-card px-4 font-sans text-[17px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "mt-1 w-full",
              })}
            >
              Book a call
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
