import { and, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import {
  DashboardClient,
  type DashboardAuditItem,
} from "@/components/roaster/DashboardClient";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
import { db } from "@/db";
import { audits, users } from "@/db/schema";
import { normalizeAuditForView } from "@/lib/roast";

export const metadata: Metadata = {
  title: "History — Roaster",
  description: "Your saved Starter landing page audits and remaining quota.",
};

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

async function DashboardContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const [userRow] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      auditsUsed: users.auditsUsed,
      maxAudits: users.maxAudits,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!userRow) {
    redirect("/login?callbackUrl=/dashboard");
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
        <DashboardClient initialUser={userRow} audits={items} />
      </main>

      <Footer />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper" aria-busy="true" />
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
