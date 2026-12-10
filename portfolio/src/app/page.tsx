import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { CaseStudySection } from "@/components/portfolio/CaseStudySection";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { Navbar } from "@/components/portfolio/Navbar";
import { ProcessSection } from "@/components/portfolio/ProcessSection";
import { ServicesSection } from "@/components/portfolio/ServicesSection";
import { TickerBand } from "@/components/portfolio/TickerBand";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";

export async function generateMetadata(): Promise<Metadata> {
  const title = `${SITE_PLACEHOLDERS.name} — Front-end engineer for SaaS landing pages`;
  const description =
    "Front-end engineering for funded SaaS startups and agencies. Landing pages, product UI, and template rescues built in Next.js with a sharp point of view.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function caseAssetExists(filename: string): boolean {
  return fs.existsSync(
    path.join(process.cwd(), "public", "case-study", filename)
  );
}

export default function HomePage() {
  const hasBeforeImage = caseAssetExists("before.png");
  const hasAfterImage = caseAssetExists("after.png");
  const hasDemoVideo = caseAssetExists("demo.mp4");

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Navbar />

      <main id="main-content" className="flex-1 overflow-x-clip">
        <HeroSection />
        <TickerBand />
        <CaseStudySection
          hasBeforeImage={hasBeforeImage}
          hasAfterImage={hasAfterImage}
          hasDemoVideo={hasDemoVideo}
        />
        <ServicesSection />
        <ProcessSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
