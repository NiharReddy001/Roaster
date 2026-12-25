import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/roaster/AuthForm";
import {
  AuthCardFallback,
  AuthUnlocksCard,
} from "@/components/roaster/AuthUnlocksCard";

export const metadata: Metadata = {
  title: "Log in — Roaster",
  description:
    "Log in with Google or email to run roasts in your dashboard and view saved history.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-6 py-10">
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col items-center lg:col-span-6 lg:items-stretch">
          <Suspense fallback={<AuthCardFallback mode="login" />}>
            <AuthForm mode="login" />
          </Suspense>

          <Link
            href="/#samples"
            className="mt-4 inline-flex items-center justify-center gap-1.5 self-center rounded-[4px] px-2 py-1 font-mono text-[13px] font-bold text-ink/85 no-underline transition-colors duration-150 hover:text-ember hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <span>Just reviewing? Explore live sample teardowns</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 stroke-[2.5]" />
          </Link>
        </div>

        <div className="lg:col-span-6">
          <AuthUnlocksCard />
        </div>
      </div>
    </div>
  );
}
