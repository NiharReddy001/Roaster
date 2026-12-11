import { and, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  DashboardClient,
  type DashboardAuditItem,
} from "@/components/roaster/DashboardClient";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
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

function formatReadableDate(dateValue: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateValue));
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

  const items: DashboardAuditItem[] = savedAudits.map((row) => {
    const view = normalizeAuditForView(row.auditResult);
    return {
      slug: row.slug,
      domain: getDomainLabel(row.normalizedUrl),
      score: row.overallScore ?? view.overallScore,
      verdictText: view.verdict || "Completed conversion audit.",
      createdAtLabel: formatReadableDate(row.createdAt),
    };
  });

  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="dashboard" initialUser={userRow} />

      <main className="relative z-10 flex-1">
        <DashboardClient
          initialUser={userRow}
          audits={items}
          initialUrl={url ?? null}
          justVerified={verified === "1"}
        />
      </main>

      <Footer />
    </div>
  );
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper" aria-busy="true" />
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
