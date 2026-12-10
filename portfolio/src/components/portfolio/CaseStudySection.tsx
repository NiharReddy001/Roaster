import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Tag";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";
import { CaseCompareSlider } from "./CaseCompareSlider";

interface CaseStudySectionProps {
  hasBeforeImage: boolean;
  hasAfterImage: boolean;
  hasDemoVideo: boolean;
}

const CASE_BLOCKS = [
  {
    heading: "The problem",
    body: "Founders can't see why their hero loses visitors in five seconds.",
  },
  {
    heading: "What I built",
    body: "A Next.js app that scrapes any landing page, scores four conversion pillars and writes three higher-converting rewrites.",
  },
  {
    heading: "The craft",
    body: "Then I redesigned the whole interface from a generic template into a system with a point of view.",
  },
] as const;

const STACK_CHIPS = ["Next.js", "TypeScript", "Tailwind"] as const;

const CASE_STATS = [
  "4 scoring pillars",
  "3 rewrites per audit",
  "1 shareable report per URL",
] as const;

export function CaseStudySection({
  hasBeforeImage,
  hasAfterImage,
  hasDemoVideo,
}: CaseStudySectionProps) {
  return (
    <Section
      id="work"
      bg="sun"
      borderY
      aria-labelledby="case-study-heading"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="case-study-heading"
            className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink"
          >
            Case study: Roaster
          </h2>
          <Tag tone="card">SHIPPED</Tag>
        </div>

        <a
          href={SITE_PLACEHOLDERS.roasterLiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({
            variant: "secondary",
            size: "md",
            className: "w-full sm:w-auto",
          })}
        >
          <span>View live</span>
          <ArrowUpRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
        </a>
      </div>

      {/* Main Split: 5/12 Narrative + 7/12 Compare & Demo Video */}
      <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-5">
          {CASE_BLOCKS.map((block) => (
            <Card key={block.heading} surface="card" className="p-6">
              <h3 className="font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink">
                {block.heading}
              </h3>
              <p className="mt-2.5 text-[17px] leading-[1.6] text-ink">
                {block.body}
              </p>
            </Card>
          ))}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {STACK_CHIPS.map((tech) => (
              <span
                key={tech}
                className="inline-flex min-h-[38px] items-center rounded-tag border-2 border-ink bg-card px-3 py-1 font-mono text-[14px] font-bold text-ink shadow-button"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <CaseCompareSlider
            hasBeforeImage={hasBeforeImage}
            hasAfterImage={hasAfterImage}
          />

          {hasDemoVideo ? (
            <div className="overflow-hidden rounded-card border-2 border-ink bg-ink shadow-card">
              <video
                src="/case-study/demo.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Roaster live walkthrough video"
                className="block w-full"
              />
            </div>
          ) : (
            <div className="flex min-h-[220px] items-center justify-center rounded-card border-2 border-dashed border-ink bg-tint p-6 text-center shadow-card">
              <span className="rounded-tag border-2 border-ink bg-card px-3 py-1.5 font-mono text-[14px] font-bold text-ink">
                ADD /public/case-study/demo.mp4
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Three Stat Tiles */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CASE_STATS.map((stat) => (
          <Card
            key={stat}
            surface="card"
            data-anim="case-stat"
            className="p-5 sm:p-6"
          >
            <p className="font-display text-[24px] font-extrabold leading-[1.15] tracking-[-0.025em] text-ink">
              {stat}
            </p>
          </Card>
        ))}
      </div>

      {/* Dashed CTA Tile Directly Below */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-card border-2 border-dashed border-ink bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <p className="font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[28px]">
          Your site could be next.
        </p>
        <a
          href="#contact"
          className={buttonStyles({
            variant: "primary",
            size: "lg",
            className: "w-full sm:w-auto",
          })}
        >
          <span>Send your URL</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
        </a>
      </div>
    </Section>
  );
}
