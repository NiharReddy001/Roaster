import { Navbar } from "@/components/roaster/Navbar";
import { StripeGuideRails } from "@/components/ui/StripeGuideRails";

export default function ReportLoading() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#F6F9FC]">
      <StripeGuideRails />
      <Navbar mode="report" />

      <main className="relative z-10 mx-auto grid w-full max-w-[1120px] flex-1 grid-cols-1 items-start gap-8 px-6 py-10 lg:grid-cols-12">
        {/* Left Sticky Rail Skeleton */}
        <aside className="lg:col-span-4">
          <div className="stripe-surface p-6">
            <div className="space-y-2">
              <div className="h-5 w-36 animate-pulse rounded bg-[#E3E8EE]" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-[#F0F4F8]" />
            </div>

            <div className="mt-6 flex flex-col items-center border-y border-[#F0F4F8] py-6">
              <div className="h-[120px] w-[120px] animate-pulse rounded-full bg-[#F0F4F8]" />
              <div className="mt-3.5 h-6 w-24 animate-pulse rounded-full bg-[#F0F4F8]" />
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="h-3 w-24 animate-pulse rounded bg-[#F0F4F8]" />
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between py-1.5"
                >
                  <div className="h-3.5 w-28 animate-pulse rounded bg-[#F0F4F8]" />
                  <div className="h-2 w-20 animate-pulse rounded-full bg-[#F0F4F8]" />
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#F0F4F8] pt-5">
              <div className="h-10 w-full animate-pulse rounded-lg bg-[#F0F4F8]" />
            </div>
          </div>
        </aside>

        {/* Right Main Column Skeleton */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <div className="stripe-surface border-t-2 border-t-[#635BFF] p-7">
            <div className="h-3 w-32 animate-pulse rounded bg-[#E3E8EE]" />
            <div className="mt-3 space-y-2">
              <div className="h-6 w-full animate-pulse rounded bg-[#F0F4F8]" />
              <div className="h-6 w-4/5 animate-pulse rounded bg-[#F0F4F8]" />
            </div>
            <div className="mt-5 h-20 w-full animate-pulse rounded-lg bg-[#F6F9FC]" />
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="h-5 w-48 animate-pulse rounded bg-[#E3E8EE]" />
              <div className="h-4 w-72 animate-pulse rounded bg-[#F0F4F8]" />
            </div>
            {[0, 1, 2, 3].map((card) => (
              <div key={card} className="stripe-surface p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-4 w-36 animate-pulse rounded bg-[#E3E8EE]" />
                  <div className="h-6 w-36 animate-pulse rounded-full bg-[#F0F4F8]" />
                </div>
                <div className="mt-4 h-16 w-full animate-pulse rounded-lg bg-[#F8FAFC]" />
                <div className="mt-4 h-4 w-5/6 animate-pulse rounded bg-[#F0F4F8]" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
