"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { notifyAccountUpdated } from "@/lib/account";
import { SMOOTH_REVEAL_EASE } from "@/lib/motion";
import { STARTER_ROASTS_COUNT } from "@/lib/scoring-metadata";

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

type ErrorField = "name" | "email" | "password" | "credentials" | "form" | null;

function toSafeRelativePath(value: string | null): string {
  if (!value) return "/dashboard";
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return "/dashboard";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = toSafeRelativePath(searchParams.get("callbackUrl"));
  const urlErrorCode = searchParams.get("error");
  const isVerifiedSuccess = searchParams.get("verified") === "1";
  const verifyError = searchParams.get("verifyError");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    verifyError === "invalid"
      ? "That verification link is invalid or expired. Log in to request a new one."
      : urlErrorCode
        ? AUTH_ERROR_COPY[urlErrorCode] ?? AUTH_ERROR_COPY.Default
        : null
  );
  const [errorField, setErrorField] = useState<ErrorField>(
    verifyError === "invalid" || urlErrorCode ? "form" : null
  );

  const isSignup = mode === "signup";
  const isBusy = submitting || isGooglePending;
  const errorId = "auth-form-error";
  const nameHasError = errorField === "name";
  const emailHasError = errorField === "email" || errorField === "credentials";
  const passwordHasError =
    errorField === "password" || errorField === "credentials";

  function clearError() {
    if (errorMessage) {
      setErrorMessage(null);
    }
    if (errorField) {
      setErrorField(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    const trimmedEmail = email.trim();
    if (isSignup && !name.trim()) {
      setErrorMessage("Enter your name.");
      setErrorField("name");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Enter a valid email address.");
      setErrorField("email");
      return;
    }
    if (password.length < (isSignup ? 8 : 1)) {
      setErrorMessage(
        isSignup
          ? "Password must be at least 8 characters."
          : "Enter your password."
      );
      setErrorField("password");
      return;
    }

    setErrorMessage(null);
    setErrorField(null);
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

        const payload = (await res.json()) as {
          error?: string;
          message?: string;
        };
        if (!res.ok) {
          setErrorMessage(payload.message ?? "Unable to create account.");
          setErrorField(payload.error === "EMAIL_IN_USE" ? "email" : "form");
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
        setErrorField("credentials");
        setSubmitting(false);
        return;
      }

      notifyAccountUpdated();
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while authenticating. Try again.");
      setErrorField("form");
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: SMOOTH_REVEAL_EASE }}
      className="mx-auto flex h-full w-full max-w-[460px] flex-col overflow-hidden rounded-card border-2 border-ink bg-card shadow-[var(--shadow-tier-primary)] lg:max-w-none"
    >
      <div className="shrink-0 border-b-2 border-[#111111] bg-sun px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
        {`STARTER ACCOUNT · ${STARTER_ROASTS_COUNT} FREE ROASTS`}
      </div>

      <div className="flex flex-1 flex-col justify-between px-5 py-4 sm:px-6 sm:py-5">
        <div>
          <div className="space-y-1">
            <h1 className="font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[30px]">
              {isSignup ? "Create Starter account" : "Welcome back"}
            </h1>
            <p className="text-[14px] leading-[1.45] text-ink/85">
              {isSignup
                ? `Use Google for instant access to ${STARTER_ROASTS_COUNT} free live roasts, or verify your email below.`
                : "Log in with Google or email to run roasts and view saved history."}
            </p>
          </div>

          {isVerifiedSuccess ? (
            <div
              role="status"
              className="mt-3 flex items-start gap-2.5 rounded-control border-2 border-ink bg-mint px-3.5 py-2.5 text-[14px] font-bold leading-snug text-ink shadow-none"
            >
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-ink"
              />
              <span>{`Email verified! Log in below to use your ${STARTER_ROASTS_COUNT} Starter roasts.`}</span>
            </div>
          ) : null}

          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={isBusy}
              onClick={() => {
                setIsGooglePending(true);
                void signIn("google", { callbackUrl });
              }}
              className="min-h-[44px] w-full rounded-[4px] text-[15px]"
            >
              {isGooglePending ? (
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin stroke-[2.5] text-ink"
                />
              ) : (
                <GoogleMark />
              )}
              <span>
                {isGooglePending
                  ? "Connecting to Google..."
                  : "Continue with Google"}
              </span>
            </Button>
          </div>

          <div className="my-3 flex items-center gap-3">
            <span className="h-0.5 flex-1 bg-ink" />
            <span className="font-mono text-[12px] font-bold uppercase text-ink">
              OR
            </span>
            <span className="h-0.5 flex-1 bg-ink" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {isSignup ? (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block font-sans text-[14px] font-bold leading-5 text-ink"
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
                    clearError();
                  }}
                  placeholder="Alex Rivera"
                  error={nameHasError}
                  aria-describedby={nameHasError ? errorId : undefined}
                  className="mt-1 min-h-[44px] py-2 text-[15px]"
                />
              </div>
            ) : null}

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="auth-email"
                  className="block font-sans text-[14px] font-bold leading-5 text-ink"
                >
                  Email
                </label>
                {isSignup ? (
                  <span className="font-mono text-[11px] font-medium text-ink/65">
                    Includes verification link
                  </span>
                ) : null}
              </div>
              <Input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError();
                }}
                placeholder="founder@yourapp.com"
                error={emailHasError}
                aria-describedby={emailHasError ? errorId : undefined}
                className="mt-1 min-h-[44px] py-2 text-[15px]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block font-sans text-[14px] font-bold leading-5 text-ink"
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
                  clearError();
                }}
                placeholder={isSignup ? "At least 8 characters" : "Your password"}
                error={passwordHasError}
                aria-describedby={passwordHasError ? errorId : undefined}
                className="mt-1 min-h-[44px] py-2 text-[15px]"
              />
            </div>

            {errorMessage ? (
              <div
                id={errorId}
                role="alert"
                aria-live="assertive"
                className="flex items-start gap-2.5 rounded-control border-2 border-[#C8281C] border-l-4 bg-[#FDECE8] px-3.5 py-2.5 text-[14px] font-semibold leading-snug text-ink shadow-none"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#C8281C]"
                />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isBusy}
              className="mt-1 min-h-[44px] w-full text-[15px]"
            >
              <span>
                {submitting
                  ? isSignup
                    ? "Creating account…"
                    : "Signing in…"
                  : isSignup
                    ? "Create Starter account"
                    : "Log in"}
              </span>
              {submitting ? (
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin stroke-[2.5]"
                />
              ) : (
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              )}
            </Button>
          </form>
        </div>

        <p className="mt-4 border-t-2 border-[#111111] pt-3 text-[14px] text-ink">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            prefetch={true}
            className="rounded-[2px] px-1 font-bold underline decoration-2 underline-offset-4 hover:text-ember roast-focus-ring"
          >
            {isSignup ? "Log in" : "Create a free account"}
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
