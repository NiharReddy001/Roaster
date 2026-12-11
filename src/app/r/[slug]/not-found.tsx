import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";

export default function ReportNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 py-16 lg:py-[112px]">
      <Card
        surface="card"
        className="w-full max-w-[520px] space-y-6 p-7 text-left sm:p-9"
      >
        <Tag tone="burnt" className="font-mono text-[14px]">
          404 · REPORT NOT FOUND
        </Tag>

        <h1 className="font-display text-[clamp(32px,5vw,44px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">
          This audit report could not be found.
        </h1>

        <p className="text-[17px] leading-[1.6] text-ink">
          The link may be incorrect, expired, or the audit may not have finished
          completing.
        </p>

        <div className="pt-2">
          <Link
            href="/"
            prefetch={true}
            className={buttonStyles({
              variant: "primary",
              size: "lg",
              className: "w-full sm:w-auto",
            })}
          >
            <span>Back to Roaster</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
