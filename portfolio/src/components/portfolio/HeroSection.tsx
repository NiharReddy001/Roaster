import { buttonStyles } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";
import { HeroCard } from "./HeroCard";

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="roast-dot-grid relative w-full py-8 sm:py-10 lg:pt-12 lg:pb-14"
    >
      <Container className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,7.5fr)_minmax(0,4.5fr)] lg:gap-10">
        {/* Left 7.5fr: 3-line H1, Subhead, CTAs, Mono Availability */}
        <div className="min-w-0">
          <h1
            id="hero-heading"
            data-anim="hero-headline"
            className="font-display text-[clamp(52px,6vw,88px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink [text-wrap:balance] sm:[text-wrap:initial]"
          >
            <span className="block sm:whitespace-nowrap">Front ends that</span>
            <span className="mt-1 block sm:whitespace-nowrap">
              <span className="relative mr-2 inline-block px-3 py-0.5">
                <span
                  aria-hidden="true"
                  data-anim="hero-marker"
                  className="pointer-events-none absolute inset-0 origin-left -skew-x-6 border-2 border-ink bg-sun shadow-button"
                />
                <span className="relative z-10">convert,</span>
              </span>
              <span>not just</span>
            </span>
            <span className="mt-1 block sm:whitespace-nowrap">look good.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-[20px] font-medium leading-[1.55] text-ink">
            I&apos;m {SITE_PLACEHOLDERS.name}, a front-end engineer. I turn
            template-looking SaaS sites into pages people remember, and click.
          </p>

          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <a
              href="#work"
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              See the Roaster case study
            </a>
            <a
              href="#contact"
              className={buttonStyles({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              Book a call
            </a>
          </div>

          <p className="mt-4 font-mono text-[14px] font-bold text-ink">
            {SITE_PLACEHOLDERS.cityOrTimezone} · replies within 24h
          </p>
        </div>

        {/* Right 4.5fr: Interactive Roaster Card + Rotated Availability Stamp */}
        <div className="min-w-0">
          <HeroCard />
        </div>
      </Container>
    </section>
  );
}
