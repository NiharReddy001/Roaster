import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

const PROCESS_STEPS = [
  {
    index: "01",
    title: "Audit",
    description:
      "I run your page through the same four-pillar rubric as Roaster.",
    spanClass: "lg:col-span-7",
  },
  {
    index: "02",
    title: "Direction",
    description:
      "One palette, two typefaces, one signature element, agreed before any code.",
    spanClass: "lg:col-span-5",
  },
  {
    index: "03",
    title: "Build",
    description:
      "Production Next.js with real data, real states, no lorem ipsum.",
    spanClass: "lg:col-span-5",
  },
  {
    index: "04",
    title: "Ship",
    description: "Deployed, documented and handed over. You own the code.",
    spanClass: "lg:col-span-7",
  },
] as const;

const PROCESS_ROWS = [
  PROCESS_STEPS.slice(0, 2),
  PROCESS_STEPS.slice(2, 4),
] as const;

export function ProcessSection() {
  return (
    <Section
      id="process"
      bg="ink"
      borderY
      aria-labelledby="process-heading"
    >
      <h2
        id="process-heading"
        className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-paper"
      >
        How we ship.
      </h2>

      <div className="mt-10 space-y-6">
        {PROCESS_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-x-6 lg:gap-y-0"
          >
            {row.map((step) => (
              <div
                key={step.index}
                data-anim="process-step"
                className={cn(
                  "grid grid-cols-1 content-start rounded-card border-2 border-paper/35 bg-ink p-6 sm:p-8 lg:row-span-3 lg:grid-rows-subgrid",
                  step.spanClass
                )}
              >
                <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em] text-sun sm:text-[64px]">
                  {step.index}
                </span>

                <h3 className="mt-5 font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] text-paper sm:text-[28px]">
                  {step.title}
                </h3>

                <p className="mt-3 text-[17px] leading-[1.6] text-paper/90">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}
