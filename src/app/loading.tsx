import { Navbar } from "@/components/roaster/Navbar";
import { Card } from "@/components/ui/Card";

export default function HomeLoading() {
  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="home" />

      <main className="relative z-10 flex-1">
        <section
          aria-label="Loading home page"
          className="roast-dot-grid relative w-full py-8 sm:py-10 lg:pt-12 lg:pb-14"
        >
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,7.5fr)_minmax(0,4.5fr)] lg:gap-10">
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="h-14 w-3/4 rounded-control border-2 border-dashed border-ink/30 bg-skeleton sm:h-20" />
                <div className="h-14 w-4/5 rounded-control border-2 border-dashed border-ink/30 bg-skeleton sm:h-20" />
                <div className="h-14 w-2/3 rounded-control border-2 border-dashed border-ink/30 bg-sun sm:h-20" />
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="h-5 w-full max-w-xl rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-5 w-4/5 max-w-lg rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
              </div>

              <div className="h-16 w-full max-w-2xl rounded-control border-2 border-ink bg-card shadow-card" />
            </div>

            <Card surface="card" className="relative overflow-hidden">
              <div className="h-14 border-b-2 border-ink bg-paper" />
              <div className="relative space-y-4 p-5">
                <div className="h-16 w-28 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-7 w-4/5 rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-5 w-full rounded-tag border-2 border-dashed border-ink/30 bg-skeleton" />
                <div className="h-10 w-32 rounded-control border-2 border-dashed border-ink/30 bg-skeleton" />
                <div
                  aria-hidden="true"
                  data-anim="scan-line"
                  className="pointer-events-none absolute inset-x-0 top-[44%] h-1 w-full bg-ember"
                />
              </div>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
