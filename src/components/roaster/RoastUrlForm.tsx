"use client";

import { ArrowRight } from "lucide-react";
import { useId, useState, type FormEvent, type Ref } from "react";
import { Button } from "@/components/ui/Button";
import { useRoastAudit } from "@/hooks/useRoastAudit";
import { cn } from "@/lib/cn";
import {
  ROAST_FORM_HELPER_COPY,
  validateAndNormalizeRoastUrl,
} from "@/lib/validateRoastUrl";
import type { QuotaModalReason } from "./QuotaModal";

export interface RoastUrlFormProps {
  id?: string;
  autoFocus?: boolean;
  source?: "home" | "demo";
  mode?: "demo" | "dashboard";
  initialUrl?: string | null;
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  /** Optional controlled bindings when the parent manages `useRoastAudit` (e.g. to swap in `RoastLoadingView`). */
  url?: string;
  onUrlChange?: (nextUrl: string) => void;
  errorMessage?: string | null;
  isSubmitting?: boolean;
  onValidSubmit?: (normalizedUrl: string) => void;
  onDisabledSubmit?: () => void;
  onQuotaExceeded?: (reason: QuotaModalReason) => void;
  className?: string;
}

export function RoastUrlForm({
  id,
  autoFocus = false,
  source = "home",
  mode = "demo",
  initialUrl = null,
  disabled = false,
  inputRef,
  url: controlledUrl,
  onUrlChange: controlledOnUrlChange,
  errorMessage: controlledErrorMessage,
  isSubmitting: controlledIsSubmitting,
  onValidSubmit,
  onDisabledSubmit,
  onQuotaExceeded,
  className,
}: RoastUrlFormProps) {
  const generatedId = useId();
  const inputId = id ?? `${source}-roast-url-${generatedId}`;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const isControlled = controlledUrl !== undefined && Boolean(onValidSubmit);

  const internalAudit = useRoastAudit({
    mode,
    initialUrl,
    onQuotaExceeded,
  });

  const [localError, setLocalError] = useState<string | null>(null);

  const currentUrl = isControlled ? controlledUrl : internalAudit.url;
  const isBusy = isControlled
    ? Boolean(controlledIsSubmitting)
    : internalAudit.isLoading;
  const displayError =
    localError ?? (isControlled ? controlledErrorMessage : internalAudit.errorMessage) ?? null;
  const hasError = Boolean(displayError);

  function handleChange(nextValue: string) {
    if (localError) {
      setLocalError(null);
    }
    if (isControlled) {
      controlledOnUrlChange?.(nextValue);
    } else {
      internalAudit.setUrl(nextValue);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (disabled) {
      onDisabledSubmit?.();
      return;
    }

    if (isBusy) {
      return;
    }

    const validation = validateAndNormalizeRoastUrl(currentUrl);
    if (!validation.ok) {
      setLocalError(validation.message);
      return;
    }

    setLocalError(null);

    if (isControlled) {
      onValidSubmit?.(validation.normalizedUrl);
      return;
    }

    void internalAudit.submitAudit(validation.normalizedUrl);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-source={source}
      data-anim="url-form"
      className={cn("w-full", className)}
    >
      <div
        className={cn(
          "flex flex-col gap-2.5 sm:flex-row",
          source === "home" ? "items-stretch" : "items-stretch sm:items-center"
        )}
      >
        <div
          className={cn(
            "min-w-0 flex-1",
            source === "home" &&
              cn(
                "rounded-control border-2 bg-card transition-shadow duration-150 focus-within:bg-white focus-within:shadow-[4px_4px_0_#111]",
                hasError ? "border-[#C8281C]" : "border-ink"
              )
          )}
        >
          <label htmlFor={inputId} className="sr-only">
            Landing page URL (e.g. yourapp.com or https://yourapp.com)
          </label>
          <input
            ref={inputRef}
            id={inputId}
            name="url"
            type="text"
            inputMode="url"
            autoFocus={autoFocus}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="url"
            value={currentUrl}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="https://yourapp.com"
            disabled={disabled || isBusy}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : helperId}
            className={cn(
              source === "home"
                ? "w-full min-w-0 rounded-control bg-transparent px-4 py-3.5 font-mono text-[15px] font-semibold leading-6 tracking-normal text-ink placeholder:font-normal placeholder:tracking-normal placeholder:text-neutral-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65 sm:text-[16px]"
                : cn(
                    "min-h-[52px] w-full min-w-0 rounded-control border-2 bg-card px-4 font-mono text-[15px] font-semibold tracking-normal text-ink placeholder:font-normal placeholder:tracking-normal placeholder:text-ink/50 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-65 sm:text-[16px]",
                    hasError ? "border-[#C8281C]" : "border-ink"
                  )
            )}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={disabled || isBusy}
          className={cn(
            "w-full shrink-0 sm:w-auto",
            source === "home" ? "min-h-[56px]" : "min-h-[52px]"
          )}
        >
          <span>{isBusy ? "Roasting…" : "Roast my page"}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 stroke-[2.5] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          />
        </Button>
      </div>

      {hasError ? (
        <div
          id={errorId}
          role="alert"
          aria-live="assertive"
          className="mt-3 flex items-start gap-2.5 rounded-control border-2 border-[#C8281C] border-l-4 bg-[#FDECE8] px-3.5 py-2.5 text-[15px] font-semibold leading-[1.4] text-ink"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#C8281C] font-mono text-[13px] font-bold leading-none text-white"
          >
            !
          </span>
          <span>{displayError}</span>
        </div>
      ) : null}

      <p
        id={helperId}
        className="mt-2.5 font-mono text-[12px] font-medium leading-[1.45] text-ink/80"
      >
        {ROAST_FORM_HELPER_COPY}
      </p>
    </form>
  );
}
