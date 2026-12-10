"use client";

import { Check } from "lucide-react";
import { useEffect } from "react";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = setTimeout(onDismiss, 2000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 inline-flex min-h-[48px] -translate-x-1/2 items-center gap-2.5 rounded-control border-2 border-ink bg-ink px-4 text-[16px] font-bold text-paper shadow-card"
    >
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-tag border-2 border-ink bg-mint text-ink">
        <Check aria-hidden="true" className="h-4 w-4 stroke-[3]" />
      </span>
      <span className="whitespace-nowrap">{message}</span>
    </div>
  );
}
