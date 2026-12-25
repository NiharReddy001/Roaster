import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/roaster/AuthForm";

export const metadata: Metadata = {
  title: "Log in — Roaster",
  description:
    "Log in with Google or email to run roasts in your dashboard and view saved history.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-6 py-8">
      <Suspense
        fallback={
          <div className="h-[460px] w-full max-w-[460px] rounded-[4px] border-2 border-[#111111] bg-white shadow-[5px_5px_0_#111111]" />
        }
      >
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
