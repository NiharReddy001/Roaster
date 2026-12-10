import { Card, type CardSurface } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

const SERVICES: ReadonlyArray<{
  index: string;
  title: string;
  description: string;
  deliverables: readonly [string, string, string];
  surface: CardSurface;
  gridClass: string;
}> = [
  {
    index: "01",
    title: "Landing pages that convert",
    description:
      "Strategy-led pages with sharp copy, clear hierarchy and one obvious next step.",
    deliverables: [
      "Hero + CTA system",
      "Responsive build",
      "Performance pass",
    ],
    surface: "card",
    gridClass: "lg:col-span-2 lg:row-span-2",
  },
  {
    index: "02",
    title: "Product UI",
    description:
      "Dashboards and app screens that feel designed, not assembled.",
    deliverables: [
      "Component system",
      "Design tokens",
      "Accessibility pass",
    ],
    surface: "sun",
    gridClass: "lg:col-span-1",
  },
  {
    index: "03",
    title: "Template rescue",
    description:
      "Your site works but looks like everyone else's. I give it a point of view.",
    deliverables: ["Audit", "Visual direction", "Rebuild"],
    surface: "paper",
    gridClass: "lg:col-span-1",
  },
];

export function ServicesSection() {
  return (
    <Section id="services" bg="paper" aria-labelledby="services-heading">
      <h2
        id="services-heading"
        className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink"
      >
        What I build.
      </h2>

      {/* Asymmetric 3-card grid: 2-col featured card + 2 stacked cards in col 3 */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:grid-rows-2">
        {SERVICES.map((service, idx) => (
          <Card
            key={service.index}
            surface={service.surface}
            data-anim="service-card"
            className={cn(
              "flex flex-col justify-between p-6 sm:p-8",
              service.gridClass
            )}
          >
            <div>
              <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[64px]">
                {service.index}
              </span>

              <h3
                className={cn(
                  "mt-5 font-display font-extrabold leading-[1.06] tracking-[-0.03em] text-ink",
                  idx === 0
                    ? "text-[28px] sm:text-[36px]"
                    : "text-[24px] sm:text-[28px]"
                )}
              >
                {service.title}
              </h3>

              <p
                className={cn(
                  "mt-3 leading-[1.6] text-ink",
                  idx === 0 ? "max-w-xl text-[18px]" : "text-[17px]"
                )}
              >
                {service.description}
              </p>
            </div>

            <ul className="mt-6 space-y-2.5 border-t-2 border-ink pt-5">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 font-mono text-[14px] font-bold text-ink"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-block h-3.5 w-3.5 shrink-0 border-2 border-ink",
                      idx === 0
                        ? "bg-ember"
                        : idx === 1
                          ? "bg-card"
                          : "bg-mint"
                    )}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  );
}
