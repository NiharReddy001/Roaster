"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { BandBadge } from "@/components/ui/BandBadge";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { StripeGuideRails } from "@/components/ui/StripeGuideRails";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { RoastLoadingView } from "./RoastLoadingView";
import { SpecimenCard } from "./SpecimenCard";

const SAMPLE_PILLS = [
  { label: "Resend · 78", slug: "resend-com-preset" },
  { label: "Cal.com · 68", slug: "cal-com-preset" },
  { label: "PostHog · 74", slug: "posthog-com-preset" },
] as const;

const RUBRIC_PILLARS = [
  {
    index: "01",
    name: "5-Second Clarity",
    weight: "25%",
    pass: "States what the product is and who it serves within one glance.",
    fail: "Vague slogans, clever wordplay, or internal category jargon.",
  },
  {
    index: "02",
    name: "Value Specificity",
    weight: "25%",
    pass: "Concrete mechanisms, workflows, or verified operational metrics.",
    fail: "Generic filler like 'all-in-one', 'next-gen', or 'seamless'.",
  },
  {
    index: "03",
    name: "CTA Friction",
    weight: "25%",
    pass: "Names the exact next step and reduces signup ambiguity.",
    fail: "Blind labels like 'Get Started' with competing primary buttons.",
  },
  {
    index: "04",
    name: "Trust Signals",
    weight: "25%",
    pass: "Recognizable customer logos, security posture, or tier transparency.",
    fail: "Zero proof, usage numbers, or credibility anchors above the fold.",
  },
] as const;

const SAMPLE_TEARDOWNS = [
  {
    domain: "resend.com",
    slug: "resend-com-preset",
    score: 78,
    takeaway:
      "Crisp three-word developer positioning and strong engineering logos, held back by a generic 'Get Started' primary CTA.",
  },
  {
    domain: "cal.com",
    slug: "cal-com-preset",
    score: 68,
    takeaway:
      "Broad 'for everyone' headline dilutes its strongest technical differentiators: open-source self-hosting and API control.",
  },
  {
    domain: "posthog.com",
    slug: "posthog-com-preset",
    score: 74,
    takeaway:
      "Concrete free-tier event numbers remove pricing friction, while the H1 hides the core analytics and replay product suite.",
  },
] as const;

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_URL: "Enter a valid landing page URL such as yourapp.com.",
  INVALID_DOMAIN: "Unable to resolve that domain. Check the spelling.",
  SSRF_BLOCKED: "Local or private network addresses cannot be audited.",
  BLOCKED_BY_WAF: "Target site blocked automated scraping via bot protection.",
  TIMEOUT: "Target site took too long to respond. Try again shortly.",
  RATE_LIMITED: "Hourly audit limit reached. Try one of the sample audits below.",
  SCRAPE_FAILED: "Failed to extract above-the-fold copy from that page.",
  STREAM_FAILED: "Audit stream ended before completing. Try again.",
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

interface RoasterWorkbenchProps {
  initialPresetSlug?: string | null;
}

export function RoasterWorkbench({
  initialPresetSlug = null,
}: RoasterWorkbenchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const heroFormRef = useRef<HTMLFormElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [submittedDomain, setSubmittedDomain] = useState("yourapp.com");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [heroInView, setHeroInView] = useState(true);

  useLayoutEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      setUrl("");
      setIsLoading(false);
      setActiveStep(0);
      setErrorMessage(null);
      setSubmittedDomain("yourapp.com");
      setHeroInView(true);
    };
  }, []);

  useEffect(() => {
    if (initialPresetSlug) {
      router.replace(`/r/${encodeURIComponent(initialPresetSlug)}`);
    }
  }, [initialPresetSlug, router]);

  useEffect(() => {
    const formEl = heroFormRef.current;
    if (!formEl || isLoading || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setHeroInView(entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(formEl);
    return () => observer.disconnect();
  }, [isLoading]);

  const focusUrlInput = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
  }, []);

  const triggerError = useCallback((code: string, fallbackMessage: string) => {
    setIsLoading(false);
    setErrorMessage(ERROR_MESSAGES[code] ?? fallbackMessage);
    setShakeKey((prev) => prev + 1);
  }, []);

  const handleCancelAudit = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setActiveStep(0);
  }, []);

  async function waitForStoredReport(
    slug: string,
    signal: AbortSignal
  ): Promise<boolean> {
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
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        body: JSON.stringify({ url: trimmed }),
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
        triggerError(
          payload.error ?? payload.code ?? "INTERNAL_ERROR",
          payload.message ?? "Audit request failed."
        );
        return;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const cachedPayload = (await response.json()) as { slug?: string };
        if (cachedPayload.slug) {
          setActiveStep(3);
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
        return;
      }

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
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F6F9FC]">
      <StripeGuideRails />

      {!isLoading ? (
        <div
          aria-hidden="true"
          className="stripe-hero-mesh pointer-events-none absolute inset-x-0 top-0 z-0 h-[580px]"
        />
      ) : null}

      <Navbar
        mode="home"
        showHomePrimaryCta={!isLoading && !heroInView}
        onRoastClick={focusUrlInput}
      />

      <main className="relative z-10 flex-1">
        {isLoading ? (
          <RoastLoadingView
            domain={submittedDomain}
            activeStep={activeStep}
            onCancel={handleCancelAudit}
          />
        ) : (
          <>
            {/* Asymmetric Flagship Split Hero */}
            <section
              aria-label="Audit your landing page"
              className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 px-6 pt-12 pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-16 lg:pb-20"
            >
              {/* Left Column: Command & Conversion Hook */}
              <div className="min-w-0 lg:col-span-6">
                <div className="inline-flex h-7 items-center gap-2 rounded-full border border-[#635BFF]/20 bg-[#635BFF]/[0.08] px-3 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#5248E5]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#635BFF]"
                  />
                  <span>ABOVE-THE-FOLD CONVERSION AUDIT</span>
                </div>

                <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-[#0A2540] sm:text-[46px]">
                  Find out why visitors bounce in five seconds.
                </h1>

                <p className="mt-4 max-w-xl text-[16px] leading-[1.6] text-[#425466] sm:text-[17px]">
                  Paste any SaaS URL. We scrape your live hero, score clarity,
                  specificity, CTA friction, and trust—and write three
                  higher-converting alternatives.
                </p>

                <form
                  ref={heroFormRef}
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-7"
                >
                  <div
                    key={shakeKey}
                    className={`flex flex-col items-stretch gap-2 rounded-xl border border-[#CBD5E1] bg-white p-1.5 shadow-[0_8px_24px_-6px_rgba(10,37,64,0.10)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/12 sm:flex-row sm:items-center ${
                      shakeKey > 0 ? "animate-input-shake" : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 sm:py-0">
                      <span
                        aria-hidden="true"
                        className="shrink-0 select-none font-mono text-[13px] text-[#697386]"
                      >
                        https://
                      </span>
                      <label htmlFor="audit-url-input" className="sr-only">
                        Landing page URL
                      </label>
                      <input
                        ref={inputRef}
                        id="audit-url-input"
                        name="url"
                        type="text"
                        value={url}
                        onChange={(e) => {
                          setUrl(e.target.value);
                          if (errorMessage) {
                            setErrorMessage(null);
                          }
                        }}
                        placeholder="yourapp.com"
                        autoComplete="url"
                        className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] font-medium text-[#0A2540] placeholder:font-normal placeholder:text-[#697386] focus:outline-none"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ transform: "translateY(-1px)" }}
                      whileTap={{ transform: "scale(0.98)" }}
                      transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                      className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#635BFF] px-5 text-[14.5px] font-semibold text-white shadow-[0_1px_2px_rgba(10,37,64,0.14)] transition-[background-color,box-shadow] duration-150 hover:bg-[#5248E5] hover:shadow-[0_6px_16px_-4px_rgba(99,91,255,0.4)] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
                    >
                      <span>Roast page</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </motion.button>
                  </div>

                  {errorMessage ? (
                    <div
                      role="alert"
                      className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#E5484D]/30 border-l-4 border-l-[#E5484D] bg-[#FEECEC] px-3.5 py-2.5 text-[13.5px] font-medium text-[#B42318]"
                    >
                      <AlertCircle
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]"
                      />
                      <span>{errorMessage}</span>
                    </div>
                  ) : null}
                </form>

                {/* Instant Sample Audits Strip */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[13px] text-[#697386]">
                    Instant samples:
                  </span>
                  {SAMPLE_PILLS.map((sample) => (
                    <Link
                      key={sample.slug}
                      href={`/r/${sample.slug}`}
                      className="inline-flex h-8 items-center rounded-full border border-[#E3E8EE] bg-white px-3 font-mono text-[12px] font-medium text-[#425466] shadow-[0_1px_2px_rgba(50,50,93,0.04)] transition-[border-color,color,background-color] duration-150 hover:border-[#635BFF]/40 hover:bg-[#635BFF]/[0.06] hover:text-[#0A2540] focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
                    >
                      {sample.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right Column: Interactive Live Specimen Card */}
              <div className="min-w-0 lg:col-span-6">
                <SpecimenCard />
              </div>
            </section>

            {/* Band 1: High-Contrast #0A2540 Navy Methodology Band */}
            <section
              id="how-it-works"
              aria-label="The 4-Pillar Rubric"
              className="relative z-10 border-y border-white/10 bg-[#0A2540] py-16 text-white sm:py-20"
            >
              <div className="mx-auto max-w-[1120px] px-6">
                <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#7A73FF]">
                  THE 4-PILLAR RUBRIC
                </p>
                <h2 className="mt-2.5 max-w-2xl text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[34px]">
                  Every second above the fold either earns trust or leaks pipeline.
                </h2>

                <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {RUBRIC_PILLARS.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] font-medium text-[#7A73FF]">
                            {pillar.index}
                          </span>
                          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-white/70">
                            {pillar.weight}
                          </span>
                        </div>
                        <h3 className="mt-3 text-[16px] font-semibold tracking-[-0.015em] text-white">
                          {pillar.name}
                        </h3>
                      </div>

                      <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-[13px] leading-[1.55]">
                        <p className="text-white/85">
                          <span className="font-semibold text-[#32D583]">Pass:</span>{" "}
                          {pillar.pass}
                        </p>
                        <p className="text-white/65">
                          <span className="font-semibold text-[#FCA5A5]">Fail:</span>{" "}
                          {pillar.fail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Band 2: Recent Sample Teardowns Grid */}
            <section
              aria-label="Recent Sample Teardowns"
              className="mx-auto max-w-[1120px] px-6 py-16"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-[22px] font-bold tracking-[-0.025em] text-[#0A2540]">
                    Recent Sample Teardowns
                  </h2>
                  <p className="mt-1 text-[15px] text-[#425466]">
                    Explore complete four-pillar scoring breakdowns and copy rewrites.
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {SAMPLE_TEARDOWNS.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/r/${item.slug}`}
                    className="stripe-surface stripe-interactive-card group flex flex-col justify-between p-6 focus-visible:outline-2 focus-visible:outline-[#635BFF] focus-visible:outline-offset-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[13.5px] font-semibold text-[#0A2540]">
                          {item.domain}
                        </span>
                        <BandBadge score={item.score} />
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <ScoreBar score={item.score} height={6} className="flex-1" />
                        <span className="font-mono text-[13px] font-semibold tabular-nums text-[#0A2540]">
                          {item.score}/100
                        </span>
                      </div>

                      <p className="mt-4 text-[14px] leading-[1.6] text-[#425466]">
                        {item.takeaway}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 border-t border-[#F0F4F8] pt-4 text-[13.5px] font-semibold text-[#635BFF]">
                      <span>Read full teardown</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
