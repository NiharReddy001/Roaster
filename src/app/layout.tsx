import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import { Suspense } from "react";
import {
  AccountProvider,
  AccountSync,
} from "@/components/roaster/AccountProvider";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
import { TopProgressBar } from "@/components/roaster/TopProgressBar";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { getServerAccountUser } from "@/lib/serverAccount";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  weight: ["700", "800"],
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Roaster — Brutally Honest Landing Page Audits",
  description:
    "Paste any SaaS URL. Roaster scrapes live copy, scores four conversion pillars, and writes publish-ready hero rewrites — zero fluff.",
};

export const viewport: Viewport = {
  themeColor: "#FFF3E3",
};

async function AccountHydrator() {
  const initialUser = await getServerAccountUser();
  return <AccountSync initialUser={initialUser} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolageGrotesque.variable} ${instrumentSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper-grid text-ink font-sans selection:bg-sun selection:text-ink">
        <MotionProvider>
          <AccountProvider>
            <Suspense fallback={null}>
              <AccountHydrator />
              <TopProgressBar />
              <ScrollToTop />
            </Suspense>

            <div className="flex min-h-screen flex-col text-ink">
              <Navbar />
              <main className="relative z-10 flex-1">{children}</main>
              <Footer />
            </div>
          </AccountProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
