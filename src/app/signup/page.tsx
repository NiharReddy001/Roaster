import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/roaster/AuthForm";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";

export const metadata: Metadata = {
  title: "Sign up — Roaster",
  description: "Create a free Starter account for 5 live landing page roasts.",
};

export default function SignupPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="auth" />

      <main className="roast-dot-grid relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <Suspense
          fallback={
            <div className="h-[540px] w-full max-w-[460px] rounded-card border-2 border-dashed border-ink/30 bg-skeleton" />
          }
        >
          <AuthForm mode="signup" />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
