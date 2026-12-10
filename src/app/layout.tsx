import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Roaster — Landing Page Conversion Audit",
  description:
    "Score above-the-fold clarity, value specificity, CTA friction, and trust signals with actionable hero copy rewrites.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F9FC] text-[#425466] font-sans selection:bg-[#635BFF]/15 selection:text-[#0A2540]">
        <MotionProvider>
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
