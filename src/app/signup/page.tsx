import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/roaster/AuthForm";
import { Footer } from "@/components/roaster/Footer";
import { Navbar } from "@/components/roaster/Navbar";
import { getServerAccountUser } from "@/lib/serverAccount";

export const metadata: Metadata = {
  title: "Sign up — Roaster",
  description: "Create a free Starter account for 5 live landing page roasts.",
};

async function SignupContent() {
  const user = await getServerAccountUser();
  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar mode="auth" initialUser={user} />

      <main className="roast-dot-grid relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <AuthForm mode="signup" />
      </main>

      <Footer />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper" aria-busy="true" />
      }
    >
      <SignupContent />
    </Suspense>
  );
}
