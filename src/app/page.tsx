import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HeroSection } from "@/components/roaster/HeroSection";
import { HomeClosingCta } from "@/components/roaster/HomeClosingCta";
import { HomeProcessStrip } from "@/components/roaster/HomeProcessStrip";
import { HomeRubricSection } from "@/components/roaster/HomeRubricSection";
import { HomeSamplesSection } from "@/components/roaster/HomeSamplesSection";
import type { AccountUser } from "@/lib/account";
import { getServerAccountUser } from "@/lib/serverAccount";

export const metadata: Metadata = {
  title: "Roaster — Brutally Honest Landing Page Audits",
  description:
    "Paste any SaaS URL. Roaster scrapes live copy, scores four conversion pillars, and writes publish-ready hero rewrites — zero fluff.",
};

interface HomePageProps {
  searchParams: Promise<{ preset?: string; url?: string; demo?: string }>;
}

function LandingShell({
  initialUser,
}: {
  initialUser: AccountUser | null | undefined;
}) {
  return (
    <div className="overflow-x-clip">
      {/* Section 1 — Hero */}
      <HeroSection initialUser={initialUser} />

      {/* Section 2 — Static 3-step process strip */}
      <HomeProcessStrip />

      {/* Section 3 — Sample teardowns proof section */}
      <HomeSamplesSection />

      {/* Section 4 — Rubric section */}
      <HomeRubricSection />

      {/* Section 5 — Closing offer CTA card */}
      <HomeClosingCta initialUser={initialUser} />
    </div>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const [{ preset, url, demo }, user] = await Promise.all([
    searchParams,
    getServerAccountUser(),
  ]);

  if (preset) {
    redirect(`/r/${encodeURIComponent(preset)}`);
  }

  if (url) {
    const encoded = encodeURIComponent(url);
    redirect(user ? `/dashboard?url=${encoded}` : `/demo?url=${encoded}`);
  }

  if (demo === "1") {
    redirect(user ? "/dashboard" : "/demo");
  }

  return <LandingShell initialUser={user} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<LandingShell initialUser={undefined} />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
