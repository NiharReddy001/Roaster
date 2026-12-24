"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import type { FormEvent, Ref } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface UrlAuditFormProps {
  idPrefix: string;
  url: string;
  onUrlChange: (nextUrl: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  errorMessage: string | null;
  formRef?: Ref<HTMLFormElement>;
  inputRef?: Ref<HTMLInputElement>;
  disabled?: boolean;
  className?: string;
}

export function UrlAuditForm({
  idPrefix,
  url,
  onUrlChange,
  onSubmit,
  errorMessage,
  formRef,
  inputRef,
  disabled = false,
  className,
}: UrlAuditFormProps) {
  const inputId = `${idPrefix}-audit-url-input`;
  const hasError = Boolean(errorMessage);

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      data-anim="url-form"
      className={cn("w-full", className)}
    >
      <div
        className={cn(
          "flex flex-col items-stretch gap-2 rounded-control border-2 bg-card p-1.5 shadow-card transition-[border-color] duration-150 sm:min-h-[64px] sm:flex-row sm:items-center",
          hasError ? "border-ember" : "border-ink"
        )}
      >
        <div className="flex min-h-[48px] min-w-0 flex-1 items-center gap-0.5 px-3">
          <span
            aria-hidden="true"
            className="shrink-0 select-none font-mono text-[14px] font-bold tracking-normal text-ink/70 sm:text-[15px]"
          >
            https://
          </span>
          <label htmlFor={inputId} className="sr-only">
            Landing page URL
          </label>
          <input
            ref={inputRef}
            id={inputId}
            name="url"
            type="text"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="yourapp.com"
            autoComplete="url"
            aria-invalid={hasError || undefined}
            className="min-h-[44px] min-w-0 flex-1 rounded-tag border-0 bg-transparent font-mono text-[15px] font-semibold tracking-normal text-ink placeholder:font-normal placeholder:tracking-normal placeholder:text-ink/50 focus:outline-none sm:text-[16px]"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={disabled}
          className="w-full shrink-0 sm:w-auto"
        >
          <span>Roast page</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
        </Button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-3 rounded-control border-2 border-ink border-l-[6px] border-l-ember bg-card px-4 py-3 text-[16px] font-semibold text-ink shadow-button"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-ember"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}
    </form>
  );
}
