import {
  StaggerList,
  StaggerListItem,
} from "@/components/ui/MotionPrimitives";

const PROCESS_STEPS = [
  {
    number: "01",
    label: "LIVE SCRAPE",
    title: "Reads your real hero",
    description:
      "Pulls your actual H1, subcopy, CTAs, and nav links — not a mockup.",
  },
  {
    number: "02",
    label: "4-PILLAR SCORE",
    title: "Flags what kills clicks",
    description:
      "Scores four conversion fundamentals and quotes the exact line that lost you a point.",
  },
  {
    number: "03",
    label: "HERO REWRITES",
    title: "Hands you replacement copy",
    description:
      "Three before-and-after hero options you can paste straight into your page.",
  },
] as const;

export function HomeProcessStrip() {
  return (
    <section
      id="how-it-works"
      aria-label="How Roaster works"
      className="scroll-mt-24 mx-auto max-w-6xl px-6 py-4 md:py-6"
    >
      <StaggerList className="grid grid-cols-1 divide-y-2 divide-black border-2 border-black bg-white shadow-[4px_4px_0_#111] md:grid-cols-3 md:divide-x-2 md:divide-y-0">
        {PROCESS_STEPS.map((step) => (
          <StaggerListItem key={step.number} className="flex flex-col p-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-[3px] bg-black px-1.5 font-mono text-[12px] font-bold leading-none text-sun tabular-nums">
                {step.number}
              </span>
              <span className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink tabular-nums">
                {step.label}
              </span>
            </div>
            <h2 className="mt-3 font-sans text-[16px] font-bold leading-snug text-ink">
              {step.title}
            </h2>
            <p className="mt-1.5 text-[14px] leading-[1.5] text-ink/85">
              {step.description}
            </p>
          </StaggerListItem>
        ))}
      </StaggerList>
    </section>
  );
}
