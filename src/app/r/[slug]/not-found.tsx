import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
import { InteractiveHoverLink } from "@/components/ui/interactive-hover-button";
import { NumberTicker } from "@/components/ui/number-ticker";
import { StripeGuideRails } from "@/components/ui/StripeGuideRails";

export default function ReportNotFound() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#F6F9FC]">
      <StripeGuideRails />
      <Navbar mode="report" />

      <main className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-1 items-center justify-center px-6 py-20">
        <div className="stripe-surface w-full max-w-[460px] space-y-5 p-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5484D]/30 bg-[#FEECEC] px-3 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#B42318]">
            <NumberTicker value={404} startValue={400} /> · REPORT NOT FOUND
          </span>
          <h1 className="text-[24px] font-bold leading-[1.2] tracking-[-0.025em] text-[#0A2540]">
            This audit report could not be found.
          </h1>
          <p className="text-[15px] leading-[1.6] text-[#425466]">
            The link may be incorrect, expired, or the audit may not have finished
            completing.
          </p>
          <div className="pt-2">
            <InteractiveHoverLink
              href="/"
              variant="primary"
              size="lg"
              hoverIcon={<ArrowRight aria-hidden="true" className="h-4 w-4" />}
            >
              Audit a page
            </InteractiveHoverLink>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
