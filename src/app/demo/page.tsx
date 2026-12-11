import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { DemoWorkbench } from "@/components/roaster/DemoWorkbench";
import { db } from "@/db";
import { guestUsage } from "@/db/schema";
import { resolveGuestIpFingerprint } from "@/lib/guest";
import { getGuestIpUsed } from "@/lib/redis";
import { getServerAccountUser } from "@/lib/serverAccount";

export const metadata: Metadata = {
  title: "Try Free Demo — Roaster",
  description:
    "Run 1 free live landing page conversion audit per IP, or create a verified Starter account for 5 roasts.",
};

interface DemoPageProps {
  searchParams: Promise<{ url?: string }>;
}

async function DemoContent({ searchParams }: DemoPageProps) {
  const [{ url }, initialUser, hdrs] = await Promise.all([
    searchParams,
    getServerAccountUser(),
    headers(),
  ]);

  let initialDemoExhausted = false;
  if (!initialUser) {
    const { fingerprintHash } = resolveGuestIpFingerprint(hdrs);
    const [guestRow, redisLocked] = await Promise.all([
      db
        .select({ auditsCount: guestUsage.auditsCount })
        .from(guestUsage)
        .where(eq(guestUsage.fingerprintHash, fingerprintHash))
        .limit(1)
        .then((rows) => rows[0] ?? null),
      getGuestIpUsed(fingerprintHash),
    ]);
    initialDemoExhausted =
      redisLocked || Boolean(guestRow && guestRow.auditsCount >= 1);
  }

  return (
    <DemoWorkbench
      initialUser={initialUser}
      initialUrl={url ?? null}
      initialDemoExhausted={initialDemoExhausted}
    />
  );
}

export default function DemoPage({ searchParams }: DemoPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper" aria-busy="true" />
      }
    >
      <DemoContent searchParams={searchParams} />
    </Suspense>
  );
}
