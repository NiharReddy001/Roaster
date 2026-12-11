"use client";

import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Stamp } from "@/components/ui/Stamp";
import { notifyAccountUpdated } from "@/lib/account";

interface AuthFormProps {
  mode: "login" | "signup";
}

function GoogleMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4"
        className="fill-sun stroke-ink"
        strokeWidth="2"
      />
      <path
        d="M15.5 9.2C14.7 8.4 13.6 8 12.3 8C9.8 8 8 9.8 8 12C8 14.2 9.8 16 12.3 16C14.4 16 15.8 14.7 16 12.8H12.3V10.8H18.1C18.2 11.3 18.3 11.7 18.3 12.2C18.3 15.7 15.8 18 12.3 18C8.8 18 6 15.3 6 12C6 8.7 8.8 6 12.3 6C14.1 6 15.6 6.7 16.8 7.8L15.5 9.2Z"
        className="fill-ink"
      />
    </svg>
  );
}

const AUTH_ERROR_COPY: Record<string, string> = {
  CredentialsSignin: "Invalid email or password. Double-check and try again.",
  OAuthAccountNotLinked:
    "That email is already registered with password login.",
  Configuration:
    "Google OAuth credentials are not configured yet in .env.local.",
  Default: "Could not complete authentication. Please try again.",
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const urlErrorCode = searchParams.get("error");
  const isVerifiedSuccess = searchParams.get("verified") === "1";
  const verifyError = searchParams.get("verifyError");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    verifyError === "invalid"
      ? "That verification link is invalid or expired. Log in to request a new one."
      : urlErrorCode
        ? AUTH_ERROR_COPY[urlErrorCode] ?? AUTH_ERROR_COPY.Default
        : null
  );

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const trimmedEmail = email.trim();
    if (isSignup && !name.trim()) {
      setErrorMessage("Enter your name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Enter a valid email address.");
      return;
    }
    if (password.length < (isSignup ? 8 : 1)) {
      setErrorMessage(
        isSignup
          ? "Password must be at least 8 characters."
          : "Enter your password."
      );
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);

    try {
      if (isSignup) {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: trimmedEmail,
            password,
          }),
        });

        const payload = (await res.json()) as { message?: string };
        if (!res.ok) {
          setErrorMessage(payload.message ?? "Unable to create account.");
          setSubmitting(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email: trimmedEmail,
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMessage(
          AUTH_ERROR_COPY[result.error] ?? AUTH_ERROR_COPY.CredentialsSignin
        );
        setSubmitting(false);
        return;
      }

      notifyAccountUpdated();
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while authenticating. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      <div className="relative z-20 -mb-3 flex justify-end pr-3">
        <Stamp score={55} label="STARTER · 5 FREE ROASTS" variant="outline" rotate="6deg" size="sm" />
      </div>

      <Card surface="card" className="relative z-10 p-6 sm:p-8">
        <div className="space-y-2">
          <h1 className="font-display text-[32px] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[36px]">
            {isSignup ? "Create Starter account" : "Welcome back"}
          </h1>
          <p className="text-[17px] leading-[1.55] text-ink">
            {isSignup
              ? "Sign up and verify your email to unlock 5 free live landing page roasts."
              : "Log in to roast pages in your dashboard and view saved teardown history."}
          </p>
        </div>

        {isVerifiedSuccess ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-control border-2 border-ink bg-mint px-4 py-3 text-[15px] font-bold text-ink shadow-button"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-ink"
            />
            <span>Email verified! Log in below to use your 5 Starter roasts.</span>
          </div>
        ) : null}

        <div className="mt-6">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => signIn("google", { callbackUrl })}
            className="w-full"
          >
            <GoogleMark />
            <span>Continue with Google</span>
          </Button>
        </div>

        <div className="my-6 flex items-center gap-3">
          <span className="h-0.5 flex-1 bg-ink" />
          <span className="font-mono text-[13px] font-bold uppercase text-ink">
            OR
          </span>
          <span className="h-0.5 flex-1 bg-ink" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isSignup ? (
            <div>
              <label
                htmlFor="auth-name"
                className="block font-sans text-[16px] font-bold text-ink"
              >
                Name
              </label>
              <Input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Alex Rivera"
                className="mt-1.5"
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="auth-email"
              className="block font-sans text-[16px] font-bold text-ink"
            >
              Email
            </label>
            <Input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="founder@yourapp.com"
              error={Boolean(errorMessage)}
              className="mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block font-sans text-[16px] font-bold text-ink"
            >
              Password
            </label>
            <Input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
              error={Boolean(errorMessage)}
              className="mt-1.5"
            />
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-control border-2 border-ink border-l-[6px] border-l-ember bg-card px-4 py-3 text-[16px] font-semibold text-ink shadow-button"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-ember"
              />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="mt-2 w-full"
          >
            <span>
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Logging in..."
                : isSignup
                  ? "Create Starter account"
                  : "Log in"}
            </span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          </Button>
        </form>

        <p className="mt-6 border-t-2 border-ink pt-4 text-[16px] text-ink">
          {isSignup ? "Already have an account? " : "Need a free Starter account? "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            className="rounded-tag px-1 font-bold underline decoration-2 underline-offset-4 hover:text-ember roast-focus-ring"
          >
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </Card>
    </div>
  );
}
