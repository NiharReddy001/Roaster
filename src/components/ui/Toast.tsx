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
      className="fixed bottom-6 left-1/2 z-50 inline-flex h-10 -translate-x-1/2 items-center gap-2 rounded-lg bg-[#0A2540] px-4 text-[13.5px] font-medium text-white shadow-[0_13px_27px_-5px_rgba(50,50,93,0.22),0_8px_16px_-8px_rgba(0,0,0,0.12)]"
    >
      <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-[#15B77E]" />
      <span className="whitespace-nowrap">{message}</span>
    </div>
  );
}
