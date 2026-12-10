import { Suspense } from "react";
import { RoasterWorkbench } from "@/components/roaster/RoasterWorkbench";

interface HomePageProps {
  searchParams: Promise<{ preset?: string; url?: string; demo?: string }>;
}

async function WorkbenchLoader({ searchParams }: HomePageProps) {
  const { preset, url, demo } = await searchParams;
  return (
    <RoasterWorkbench
      initialPresetSlug={preset ?? null}
      initialUrl={url ?? null}
      openDemoOnMount={demo === "1"}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<RoasterWorkbench />}>
      <WorkbenchLoader searchParams={searchParams} />
    </Suspense>
  );
}
