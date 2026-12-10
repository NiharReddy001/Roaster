"use client";

import { ArrowRight, RotateCcw, X } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { BMC_URL, notifyAccountUpdated } from "@/lib/account";
import { CoffeeMark } from "./CoffeeMark";

export type QuotaModalReason =
  | "GUEST_QUOTA_EXCEEDED"
  | "STARTER_QUOTA_EXCEEDED";

interface QuotaModalProps {
  reason: QuotaModalReason | null;
  onClose: () => void;
  onResetComplete?: () => void;
}

export function QuotaModal({
  reason,
  onClose,
  onResetComplete,
}: QuotaModalProps) {
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    if (!reason) {
      return;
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

  async function handleResetDemoQuota() {
    setResetting(true);
    setResetError(null);
    try {
      const res = await fetch("/api/account/reset-demo-quota", {
        method: "POST",
      });
      if (!res.ok) {
        setResetError("Could not reset quota. Try signing in again.");
        setResetting(false);
        return;
      }
      notifyAccountUpdated();
      setResetting(false);
      onResetComplete?.();
      onClose();
    } catch {
      setResetError("Network error while resetting demo quota.");
      setResetting(false);
    }
  }

  const isGuest = reason === "GUEST_QUOTA_EXCEEDED";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <Card
        surface="card"
        className="relative w-full max-w-[520px] space-y-6 p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <Tag tone="ember">
            {isGuest ? "GUEST LIMIT · 1/1 USED" : "STARTER LIMIT · 5/5 USED"}
          </Tag>
          <Button
            variant="ghost"
            size="md"
            aria-label="Close modal"
            onClick={onClose}
            className="min-h-[40px] px-2.5"
          >
            <X aria-hidden="true" className="h-5 w-5 stroke-[2.5]" />
          </Button>
        </div>

        <div className="space-y-3">
          <h2
            id="quota-modal-heading"
            className="font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[32px]"
          >
            {isGuest
              ? "You've used your 1 free guest roast. Create a free Starter account for 5 more."
              : "You've used all 5 Starter roasts."}
          </h2>

          <p className="text-[17px] leading-[1.6] text-ink">
            {isGuest
              ? "Starter accounts are free, save your full roast history, and include 5 live page audits."
              : "If Roaster helped sharpen your hero copy, consider supporting the project—or reset your demo quota below to keep testing."}
          </p>
        </div>

        {resetError ? (
          <div
            role="alert"
            className="rounded-control border-2 border-ink border-l-[6px] border-l-ember bg-paper px-4 py-3 text-[16px] font-semibold text-ink"
          >
            {resetError}
          </div>
        ) : null}

        {isGuest ? (
          <div className="flex flex-col gap-3">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="w-full"
            >
              <span>Continue with Google</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
            </Button>

            <Link
              href="/signup"
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              <span>Sign up with email</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <a
              href={BMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              <CoffeeMark size={20} />
              <span>Buy me a coffee</span>
            </a>

            <Button
              variant="secondary"
              size="lg"
              disabled={resetting}
              onClick={handleResetDemoQuota}
              className="w-full"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
              <span>
                {resetting ? "Resetting..." : "[Demo] Reset 5 roasts"}
              </span>
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
