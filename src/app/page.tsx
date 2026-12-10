import { Suspense } from "react";
import { RoasterWorkbench } from "@/components/roaster/RoasterWorkbench";

interface HomePageProps {
  searchParams: Promise<{ preset?: string }>;
}

async function WorkbenchLoader({ searchParams }: HomePageProps) {
  const { preset } = await searchParams;
  return <RoasterWorkbench initialPresetSlug={preset ?? null} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F9FC]" aria-busy="true" />
      }
    >
      <WorkbenchLoader searchParams={searchParams} />
    </Suspense>
  );
}
