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
    <div className="flex min-h-[calc(100vh-74px)] items-center justify-center px-6 py-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex h-full min-w-0 flex-col">
            <Suspense fallback={<AuthCardFallback mode="login" />}>
              <AuthForm mode="login" />
            </Suspense>
          </div>

          <div className="flex h-full min-w-0 flex-col">
            <AuthUnlocksCard />
          </div>
        </div>

        <div className="mt-3 flex justify-center">
          <Link
            href="/#samples"
            className="group inline-flex items-center justify-center gap-1.5 rounded-[4px] px-2 py-1 font-mono text-[13px] font-bold text-ink/85 no-underline underline-offset-4 transition-colors duration-150 hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <span>Just reviewing? Explore live sample teardowns</span>
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
