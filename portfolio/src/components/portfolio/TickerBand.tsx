import { SITE_PLACEHOLDERS } from "@/lib/placeholders";

const TICKER_ITEMS = [
  "NEXT.JS",
  "TYPESCRIPT",
  "TAILWIND",
  "ACCESSIBLE BY DEFAULT",
  "PIXEL-LEVEL POLISH",
  `SHIPS IN ${SITE_PLACEHOLDERS.typicalTurnaround}`,
] as const;

export function TickerBand() {
  return (
    <div
      aria-label="Capabilities and turnaround"
      className="w-full overflow-hidden border-y-2 border-ink bg-ink py-4"
    >
      <div
        data-anim="ticker"
        className="flex w-max items-center whitespace-nowrap font-mono text-[15px] font-bold tracking-[0.06em] text-sun sm:text-[16px]"
      >
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1 ? true : undefined}
            className="flex shrink-0 items-center gap-6 pr-6"
          >
            {TICKER_ITEMS.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 bg-ember"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
