import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RoasterLanding } from "@/components/roaster/RoasterLanding";
import { getServerAccountUser } from "@/lib/serverAccount";

interface HomePageProps {
  searchParams: Promise<{ preset?: string; url?: string; demo?: string }>;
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

  return <RoasterLanding initialUser={user} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<RoasterLanding initialUser={undefined} />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
