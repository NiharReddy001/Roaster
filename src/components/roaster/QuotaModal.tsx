"use client";

import { ArrowRight, X } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";

export type QuotaModalReason =
  | "GUEST_QUOTA_EXCEEDED"
  | "STARTER_QUOTA_EXCEEDED";

interface QuotaModalProps {
  reason: QuotaModalReason | null;
  onClose: () => void;
}

export function QuotaModal({ reason, onClose }: QuotaModalProps) {
  useEffect(() => {
    if (!reason) {
      return undefined;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reason, onClose]);

  if (!reason) {
    return null;
  }

  const isGuest = reason === "GUEST_QUOTA_EXCEEDED";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 px-4 py-6"
    >
      <Card
        surface="card"
        className="relative w-full max-w-[480px] space-y-6 p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <Tag tone={isGuest ? "sun" : "ember"}>
            {isGuest ? "DEMO LIMIT REACHED" : "STARTER LIMIT REACHED"}
          </Tag>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-control border-2 border-ink bg-paper text-ink shadow-button roast-interactive roast-focus-ring"
          >
            <X aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="space-y-3">
          <h2
            id="quota-modal-heading"
            className="font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[32px]"
          >
            {isGuest
              ? "Your 1 free IP demo roast is used."
              : "You've used all 5 Starter roasts."}
          </h2>
          <p className="text-[17px] leading-[1.6] text-ink">
            {isGuest
              ? "Sign up & verify your account to unlock 5 full roasts and save your teardown history."
              : "All 5 Starter audits on this account have been used. Open your dashboard to review saved reports anytime."}
          </p>
        </div>

        {isGuest ? (
          <div className="flex flex-col gap-3">
            <Link
              href="/signup"
              onClick={onClose}
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              <span>Sign up &amp; verify for 5 roasts</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
            </Link>

            <Button
              type="button"
              variant="sun"
              size="lg"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="w-full"
            >
              <span>Continue with Google (instant verify)</span>
            </Button>

            <Link
              href="/login"
              onClick={onClose}
              className={buttonStyles({
                variant: "secondary",
                size: "lg",
                className: "w-full",
              })}
            >
              <span>Already verified? Log in</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard"
              onClick={onClose}
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              <span>View saved history</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
            </Link>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onClose}
              className="w-full"
            >
              <span>Close</span>
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
