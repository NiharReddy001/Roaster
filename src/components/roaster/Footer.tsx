import Link from "next/link";
import { BrandMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-[#E3E8EE] bg-white/75 py-8">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-[13.5px] text-[#697386]">
          <BrandMark />
          <span>Roaster · Conversion Audit</span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[13.5px] font-medium text-[#425466]">
          <Link
            href="/"
            className="transition-colors duration-150 hover:text-[#0A2540]"
          >
            Home
          </Link>
          <Link
            href="/r/resend-com-preset"
            className="transition-colors duration-150 hover:text-[#0A2540]"
          >
            resend.com
          </Link>
          <Link
            href="/r/cal-com-preset"
            className="transition-colors duration-150 hover:text-[#0A2540]"
          >
            cal.com
          </Link>
          <Link
            href="/r/posthog-com-preset"
            className="transition-colors duration-150 hover:text-[#0A2540]"
          >
            posthog.com
          </Link>
        </div>
      </div>
    </footer>
  );
}
