const PROCESS_STEPS = [
  {
    code: "01 · LIVE SCRAPE",
    title: "Reads your real hero",
    description:
      "Pulls your actual H1, subcopy, CTAs, and nav links — not a mockup.",
  },
  {
    code: "02 · 4-PILLAR SCORE",
    title: "Flags what kills clicks",
    description:
      "Scores four conversion fundamentals and quotes the exact line that lost you a point.",
  },
  {
    code: "03 · HERO REWRITES",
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
      className="scroll-mt-24 w-full border-y-2 border-ink bg-card"
    >
      <div className="mx-auto max-w-6xl px-6">
        <ol className="grid grid-cols-1 divide-y-2 divide-ink/15 md:grid-cols-3 md:divide-x-2 md:divide-y-0">
          {PROCESS_STEPS.map((step, index) => (
            <li
              key={step.code}
              className={
                index === 0
                  ? "py-3 md:py-5 md:pr-6"
                  : index === 1
                    ? "py-3 md:px-6 md:py-5"
                    : "py-3 md:py-5 md:pl-6"
              }
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink">
                {step.code}
              </p>
              <h2 className="mt-1 font-sans text-[17px] font-bold leading-snug text-ink">
                {step.title}
              </h2>
              <p className="mt-1 text-[14px] leading-[1.5] text-ink/85">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
