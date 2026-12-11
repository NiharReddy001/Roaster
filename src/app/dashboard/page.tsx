import { and, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  DashboardClient,
  type DashboardAuditItem,
} from "@/components/roaster/DashboardClient";
import { db } from "@/db";
import { audits } from "@/db/schema";
import { normalizeAuditForView } from "@/lib/roast";
import { getServerAccountUser } from "@/lib/serverAccount";

export const metadata: Metadata = {
  title: "Dashboard — Roaster",
  description:
    "Run live landing page roasts, track your 5 Starter audits, and open saved teardown history.",
};

interface DashboardPageProps {
  searchParams: Promise<{ url?: string; verified?: string }>;
}

function getDomainLabel(normalizedUrl: string): string {
  try {
    return new URL(normalizedUrl).hostname;
  } catch {
    return normalizedUrl;
  }
}

function formatReadableDateTime(dateValue: Date | string): string {
  const d = new Date(dateValue);
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
  return `${datePart} · ${timePart}`;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="rounded-[4px] border-2 border-[#111111] bg-white p-6 shadow-[4px_4px_0_#111111] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <div className="h-6 w-48 rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
            <div className="h-10 w-64 rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
          </div>
          <div className="h-12 w-36 rounded-[4px] border-2 border-[#111111]/30 bg-skeleton" />
        </div>
        <div className="mt-6 border-t-2 border-[#111111] pt-6">
          <div className="h-4 w-full rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-64 rounded-[4px] border-2 border-[#111111] bg-white p-6 shadow-[4px_4px_0_#111111]"
          >
            <div className="h-14 w-24 rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
            <div className="mt-5 h-5 w-40 rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
            <div className="mt-4 h-3 w-full rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
            <div className="mt-5 h-12 w-full rounded-[2px] border-2 border-[#111111]/30 bg-skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function DashboardContent({ searchParams }: DashboardPageProps) {
  const [{ url, verified }, userRow] = await Promise.all([
    searchParams,
    getServerAccountUser(),
  ]);

  if (!userRow) {
    const callback = url
      ? `/dashboard?url=${encodeURIComponent(url)}`
      : "/dashboard";
    redirect(`/login?callbackUrl=${encodeURIComponent(callback)}`);
  }

  const savedAudits = await db
    .select({
      slug: audits.slug,
      normalizedUrl: audits.normalizedUrl,
      overallScore: audits.overallScore,
      auditResult: audits.auditResult,
      createdAt: audits.createdAt,
    })
    .from(audits)
    .where(
      and(eq(audits.userId, userRow.id), eq(audits.status, "completed"))
    )
    .orderBy(desc(audits.createdAt))
    .limit(30);

  const items: DashboardAuditItem[] = savedAudits.map((row, index) => {
    const view = normalizeAuditForView(row.auditResult);
    return {
      slug: row.slug,
      domain: getDomainLabel(row.normalizedUrl),
      score: row.overallScore ?? view.overallScore,
      verdictText: view.verdict || "Completed conversion audit.",
      createdAtLabel: formatReadableDateTime(row.createdAt),
      isCachedFree: index >= userRow.auditsUsed,
    };
  });

  return (
    <DashboardClient
      initialUser={userRow}
      audits={items}
      initialUrl={url ?? null}
      justVerified={verified === "1"}
    />
  );
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-6 py-10 lg:py-12">
      <div className="border-b-2 border-[#111111] pb-5">
        <span className="inline-flex rounded-[2px] border-2 border-[#111111] bg-sun px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
          STARTER WORKBENCH
        </span>
        <h1 className="mt-3 font-display text-[clamp(30px,4vw,44px)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#111111]">
          Roaster Dashboard
        </h1>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
