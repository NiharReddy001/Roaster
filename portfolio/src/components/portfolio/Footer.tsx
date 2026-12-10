import { Container } from "@/components/ui/Container";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";
import { BrandFlame } from "./Navbar";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-ink bg-ink py-16 text-paper">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-8 border-b-2 border-paper/25 pb-10 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <a
              href="#top"
              className="inline-flex items-center gap-4 rounded-tag roast-focus-ring"
            >
              <BrandFlame size={48} />
              <span className="font-display text-[clamp(48px,7vw,84px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-paper">
                {SITE_PLACEHOLDERS.name}
              </span>
            </a>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[15px] font-bold"
          >
            <a
              href={SITE_PLACEHOLDERS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              GitHub
            </a>
            <a
              href={SITE_PLACEHOLDERS.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-sun underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-paper roast-focus-ring"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${SITE_PLACEHOLDERS.email}`}
              className="inline-flex min-h-[44px] items-center rounded-tag px-1 text-paper underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-sun roast-focus-ring"
            >
              {SITE_PLACEHOLDERS.email}
            </a>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 text-[16px] text-paper/85 sm:flex-row sm:items-center">
          <p>Designed and built by me with Next.js.</p>
          <p className="font-mono text-[14px] text-sun">
            © {year} {SITE_PLACEHOLDERS.name}
          </p>
        </div>
      </Container>
    </footer>
  );
}
