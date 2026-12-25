import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/roaster/AuthForm";
import { STARTER_ROASTS_COUNT } from "@/lib/scoring-metadata";

export const metadata: Metadata = {
  title: "Sign up — Roaster",
  description: `Sign in with Google for instant access or verify your email for ${STARTER_ROASTS_COUNT} free live landing page roasts.`,
};

export default function SignupPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-6 py-8">
      <Suspense
        fallback={
          <div className="h-[520px] w-full max-w-[460px] rounded-[4px] border-2 border-[#111111] bg-white shadow-[5px_5px_0_#111111]" />
        }
      >
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
