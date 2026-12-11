"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { notifyAccountUpdated } from "@/lib/account";
import type { QuotaModalReason } from "@/components/roaster/QuotaModal";

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_URL: "Enter a valid landing page URL such as yourapp.com.",
  INVALID_DOMAIN: "Unable to resolve that domain. Check the spelling.",
  SSRF_BLOCKED: "Local or private network addresses cannot be audited.",
  BLOCKED_BY_WAF: "Target site blocked automated scraping via bot protection.",
  TIMEOUT: "Target site took too long to respond. Try again shortly.",
  RATE_LIMITED: "Hourly audit limit reached. Try one of the sample audits.",
  SCRAPE_FAILED: "Failed to extract above-the-fold copy from that page.",
  STREAM_FAILED: "Audit stream ended before completing. Try again.",
  EMAIL_NOT_VERIFIED: "Verify your email to unlock 5 Starter roasts.",
  UNAUTHORIZED: "Log in or open /demo to run a landing page roast.",
  INTERNAL_ERROR: "Something went wrong while running the audit. Try again.",
};

function getDisplayDomain(rawInput: string): string {
  const trimmed = rawInput.trim();
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    return new URL(candidate).hostname;
  } catch {
    return trimmed || "yourapp.com";
  }
}

interface UseRoastAuditOptions {
  mode: "demo" | "dashboard";
  initialUrl?: string | null;
  onQuotaExceeded?: (reason: QuotaModalReason) => void;
  onEmailNotVerified?: () => void;
}

export function useRoastAudit({
  mode,
  initialUrl = null,
  onQuotaExceeded,
  onEmailNotVerified,
}: UseRoastAuditOptions) {
  const router = useRouter();
  const abortControllerRef = useRef<AbortController | null>(null);

  const [url, setUrl] = useState(
    initialUrl ? initialUrl.replace(/^https?:\/\//i, "") : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [submittedDomain, setSubmittedDomain] = useState("yourapp.com");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useLayoutEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      setIsLoading(false);
      setActiveStep(0);
      setErrorMessage(null);
      setSubmittedDomain("yourapp.com");
    };
  }, []);

  const triggerError = useCallback((code: string, fallbackMessage: string) => {
    setIsLoading(false);
    setErrorMessage(ERROR_MESSAGES[code] ?? fallbackMessage);
  }, []);

  const handleCancelAudit = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setActiveStep(0);
    setErrorMessage(null);
  }, []);

  const waitForStoredReport = useCallback(
    async (slug: string, signal: AbortSignal): Promise<boolean> => {
      for (let attempt = 0; attempt < 5; attempt++) {
        if (signal.aborted) {
          return false;
        }
        const res = await fetch(`/api/audit/${encodeURIComponent(slug)}`, {
          method: "GET",
          signal,
        });
        if (res.ok) {
          return true;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      return false;
    },
    []
  );

  const handleUrlChange = useCallback(
    (nextUrl: string) => {
      setUrl(nextUrl);
      if (errorMessage) {
        setErrorMessage(null);
      }
    },
    [errorMessage]
  );

  const submitAudit = useCallback(async () => {
    if (isLoading) {
      return;
    }

    const trimmed = url.trim();
    if (!trimmed) {
      triggerError("INVALID_URL", "Enter a valid landing page URL.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    const loadStartMs = performance.now();
    setErrorMessage(null);
    setSubmittedDomain(getDisplayDomain(trimmed));
    setActiveStep(0);
    setIsLoading(true);

    const readStepTimer = setTimeout(() => {
      if (!controller.signal.aborted) {
        setActiveStep((current) => (current < 1 ? 1 : current));
      }
    }, 700);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed, mode }),
        signal: controller.signal,
      });

      clearTimeout(readStepTimer);

      if (controller.signal.aborted) {
        return;
      }

      if (!response.ok) {
        let payload: { error?: string; code?: string; message?: string } = {};
        try {
          payload = (await response.json()) as {
            error?: string;
            code?: string;
            message?: string;
          };
        } catch {
          // Ignore invalid JSON
        }

        const code = payload.code ?? payload.error ?? "INTERNAL_ERROR";

        if (response.status === 402) {
          setIsLoading(false);
          const reason: QuotaModalReason =
            code === "STARTER_QUOTA_EXCEEDED"
              ? "STARTER_QUOTA_EXCEEDED"
              : "GUEST_QUOTA_EXCEEDED";
          onQuotaExceeded?.(reason);
          return;
        }

        if (response.status === 403 && code === "EMAIL_NOT_VERIFIED") {
          setIsLoading(false);
          onEmailNotVerified?.();
          triggerError(code, payload.message ?? ERROR_MESSAGES.EMAIL_NOT_VERIFIED);
          return;
        }

        triggerError(code, payload.message ?? "Audit request failed.");
        return;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const cachedPayload = (await response.json()) as { slug?: string };
        if (cachedPayload.slug) {
          setActiveStep(3);
          const remainingMs = Math.max(
            0,
            650 - (performance.now() - loadStartMs)
          );
          if (remainingMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, remainingMs));
          }
          if (controller.signal.aborted) {
            return;
          }
          notifyAccountUpdated();
          router.refresh();
          router.push(`/r/${cachedPayload.slug}`);
          return;
        }
        triggerError("INTERNAL_ERROR", "Cached report could not be opened.");
        return;
      }

      const streamSlug = response.headers.get("X-Audit-Slug");
      setActiveStep(2);

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Streaming response body is unavailable.");
      }

      const decoder = new TextDecoder();
      let accumulated = "";
      const STREAM_ERROR_MARKER = "__STREAM_ERROR__:";

      while (true) {
        const { done, value } = await reader.read();
        if (controller.signal.aborted) {
          await reader.cancel();
          return;
        }
        if (done) {
          break;
        }
        accumulated += decoder.decode(value, { stream: true });

        const markerIndex = accumulated.indexOf(STREAM_ERROR_MARKER);
        if (markerIndex !== -1) {
          const rawErr = accumulated
            .slice(markerIndex + STREAM_ERROR_MARKER.length)
            .trim();
          let errJson: { error?: string; message?: string } = {};
          try {
            errJson = JSON.parse(rawErr) as { error?: string; message?: string };
          } catch {
            // Ignore malformed error payload
          }
          await reader.cancel();
          triggerError(
            errJson.error ?? "STREAM_FAILED",
            errJson.message ?? "Audit stream failed before completing."
          );
          notifyAccountUpdated();
          return;
        }

        if (accumulated.includes('"rewrites"')) {
          setActiveStep(3);
        }
      }

      accumulated += decoder.decode();
      if (!accumulated.includes('"overallScore"') || !streamSlug) {
        triggerError(
          "STREAM_FAILED",
          "Audit stream ended without returning valid scores."
        );
        notifyAccountUpdated();
        return;
      }

      const ready = await waitForStoredReport(streamSlug, controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      if (!ready) {
        triggerError(
          "INTERNAL_ERROR",
          "Audit finished but report persistence timed out."
        );
        notifyAccountUpdated();
        return;
      }

      const remainingMs = Math.max(0, 650 - (performance.now() - loadStartMs));
      if (remainingMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingMs));
      }
      if (controller.signal.aborted) {
        return;
      }

      notifyAccountUpdated();
      router.refresh();
      router.push(`/r/${streamSlug}`);
    } catch (err) {
      clearTimeout(readStepTimer);
      if (controller.signal.aborted) {
        return;
      }
      triggerError(
        "INTERNAL_ERROR",
        err instanceof Error ? err.message : "Unexpected error while auditing."
      );
      notifyAccountUpdated();
    }
  }, [
    isLoading,
    mode,
    onEmailNotVerified,
    onQuotaExceeded,
    router,
    triggerError,
    url,
    waitForStoredReport,
  ]);

  return {
    url,
    setUrl: handleUrlChange,
    isLoading,
    activeStep,
    submittedDomain,
    errorMessage,
    submitAudit,
    handleCancelAudit,
  };
}
