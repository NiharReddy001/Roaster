"use client";

import { ArrowRight, Check, X } from "lucide-react";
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
import { Card, type CardSurface } from "@/components/ui/Card";
import { getDoneness } from "@/components/ui/doneness";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { Section } from "@/components/ui/Section";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { Toast } from "@/components/ui/Toast";
import { notifyAccountUpdated } from "@/lib/account";
import { cn } from "@/lib/cn";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { QuotaModal, type QuotaModalReason } from "./QuotaModal";
import { RoastLoadingView } from "./RoastLoadingView";
import { SpecimenCard } from "./SpecimenCard";
import { UrlAuditForm } from "./UrlAuditForm";

const SAMPLE_PILLS = [
  { label: "Resend · 78", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", score: 74, slug: "posthog-com-preset" },
] as const;

const RUBRIC_PILLARS = [
  {
    index: "01",
    name: "5-Second Clarity",
    weight: "25%",
    spanClass: "lg:col-span-7",
    pass: "States what the product is and who it serves within one glance.",
    fail: "Vague slogans, clever wordplay, or internal category jargon.",
  },
  {
    index: "02",
    name: "Value Specificity",
    weight: "25%",
    spanClass: "lg:col-span-5",
    pass: "Concrete mechanisms, workflows, or verified operational metrics.",
    fail: "Generic filler like 'all-in-one', 'next-gen', or 'seamless'.",
  },
  {
    index: "03",
    name: "CTA Friction",
    weight: "25%",
    spanClass: "lg:col-span-5",
    pass: "Names the exact next step and reduces signup ambiguity.",
    fail: "Blind labels like 'Get Started' with competing primary buttons.",
  },
  {
    index: "04",
    name: "Trust Signals",
    weight: "25%",
    spanClass: "lg:col-span-7",
    pass: "Recognizable customer logos, security posture, or tier transparency.",
    fail: "Zero proof, usage numbers, or credibility anchors above the fold.",
  },
] as const;

const RUBRIC_ROWS = [
  RUBRIC_PILLARS.slice(0, 2),
  RUBRIC_PILLARS.slice(2, 4),
] as const;

const SAMPLE_TEARDOWNS: ReadonlyArray<{
  domain: string;
  slug: string;
  score: number;
  surface: CardSurface;
  takeaway: string;
}> = [
  {
    domain: "resend.com",
    slug: "resend-com-preset",
    score: 78,
    surface: "card",
    takeaway:
      "Crisp three-word developer positioning and strong engineering logos, held back by a generic 'Get Started' primary CTA.",
  },
  {
    domain: "cal.com",
    slug: "cal-com-preset",
    score: 68,
    surface: "sun",
    takeaway:
      "Broad 'for everyone' headline dilutes its strongest technical differentiators: open-source self-hosting and API control.",
  },
  {
    domain: "posthog.com",
    slug: "posthog-com-preset",
    score: 74,
    surface: "paper",
    takeaway:
      "Concrete free-tier event numbers remove pricing friction, while the H1 hides the core analytics and replay product suite.",
  },
];

const TICKER_ITEMS = [
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
  "RESEND 78 / CAL.COM 68 / POSTHOG 74",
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
  initialUrl?: string | null;
  openDemoOnMount?: boolean;
}

export function RoasterWorkbench({
  initialPresetSlug = null,
  initialUrl = null,
  openDemoOnMount = false,
}: RoasterWorkbenchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const heroFormRef = useRef<HTMLFormElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [url, setUrl] = useState(
    initialUrl ? initialUrl.replace(/^https?:\/\//i, "") : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [submittedDomain, setSubmittedDomain] = useState("yourapp.com");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorSource, setErrorSource] = useState<"hero" | "closing">("hero");
  const [heroInView, setHeroInView] = useState(true);
  const [heroTilt, setHeroTilt] = useState(0);
  const [showDemoSelector, setShowDemoSelector] = useState(openDemoOnMount);
  const [quotaModalReason, setQuotaModalReason] =
    useState<QuotaModalReason | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useLayoutEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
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
    if (initialUrl) {
      const cleaned = initialUrl.replace(/^https?:\/\//i, "");
      const id = requestAnimationFrame(() => setUrl(cleaned));
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [initialUrl]);

  useEffect(() => {
    if (openDemoOnMount) {
      const id = requestAnimationFrame(() => {
        setShowDemoSelector(true);
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [openDemoOnMount]);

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

  const handleTryDemo = useCallback(() => {
    setShowDemoSelector(true);
    focusUrlInput();
  }, [focusUrlInput]);

  const triggerError = useCallback((code: string, fallbackMessage: string) => {
    setIsLoading(false);
    setErrorMessage(ERROR_MESSAGES[code] ?? fallbackMessage);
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

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
    source: "hero" | "closing" = "hero"
  ) {
    event.preventDefault();
    if (isLoading) {
      return;
    }

    setErrorSource(source);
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

        if (response.status === 402) {
          setIsLoading(false);
          const code = payload.code ?? payload.error;
          setQuotaModalReason(
            code === "STARTER_QUOTA_EXCEEDED"
              ? "STARTER_QUOTA_EXCEEDED"
              : "GUEST_QUOTA_EXCEEDED"
          );
          return;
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
          const remainingMs = Math.max(0, 650 - (performance.now() - loadStartMs));
          if (remainingMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, remainingMs));
          }
          if (controller.signal.aborted) {
            return;
          }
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

      const remainingMs = Math.max(0, 650 - (performance.now() - loadStartMs));
      if (remainingMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingMs));
      }
      if (controller.signal.aborted) {
        return;
      }

      notifyAccountUpdated();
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

  function handleUrlChange(nextUrl: string) {
    setUrl(nextUrl);
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function handleHeroPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) {
      return;
    }
    const normalized = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    setHeroTilt(Number((normalized * 1.5).toFixed(2)));
  }

  function handleHeroPointerLeave() {
    setHeroTilt(0);
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-paper text-ink">
      <Navbar
        mode="home"
        showHomePrimaryCta={!isLoading && !heroInView}
        onRoastClick={focusUrlInput}
        onTryDemoClick={handleTryDemo}
      />

      <main className="relative z-10 flex-1 overflow-x-clip">
        {isLoading ? (
          <RoastLoadingView
            domain={submittedDomain}
            activeStep={activeStep}
            onCancel={handleCancelAudit}
          />
        ) : (
          <>
            {/* Section 2: 7.5/4.5 Split Hero on Warm Paper + 8% Ink Dot Grid */}
            <section
              aria-label="Audit your landing page"
              onPointerMove={handleHeroPointerMove}
              onPointerLeave={handleHeroPointerLeave}
              className="roast-dot-grid relative w-full py-8 sm:py-10 lg:pt-12 lg:pb-16"
            >
              <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,7.5fr)_minmax(0,4.5fr)] lg:gap-10">
                {/* Left 7.5fr: Headline, Subhead, URL Form, Instant Samples */}
                <div className="min-w-0">
                  <h1
                    data-anim="hero-headline"
                    className="font-display text-[clamp(44px,5.5vw,82px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink [text-wrap:balance] sm:[text-wrap:initial]"
                  >
                    <span className="block sm:whitespace-nowrap">
                      Find out why
                    </span>
                    <span className="block sm:whitespace-nowrap">
                      visitors bounce{"\u00A0"}in
                    </span>
                    <span className="mt-1 block sm:whitespace-nowrap">
                      <span className="relative inline-block px-3 py-0.5">
                        <span
                          aria-hidden="true"
                          data-anim="hero-marker"
                          className="roast-marker-wipe pointer-events-none absolute inset-0 -skew-x-6 border-2 border-ink bg-sun shadow-button"
                        />
                        <span className="relative z-10">five seconds.</span>
                      </span>
                    </span>
                  </h1>

                  <p className="mt-4 max-w-2xl text-[20px] font-medium leading-[1.55] text-ink">
                    Paste any SaaS URL. We scrape your live hero, score
                    clarity, specificity, CTA friction, and trust—and write
                    three higher-converting alternatives.
                  </p>

                  <div className="mt-5 max-w-2xl">
                    <UrlAuditForm
                      idPrefix="hero"
                      formRef={heroFormRef}
                      inputRef={inputRef}
                      url={url}
                      onUrlChange={handleUrlChange}
                      onSubmit={(e) => handleSubmit(e, "hero")}
                      errorMessage={errorSource === "hero" ? errorMessage : null}
                    />
                  </div>

                  {showDemoSelector ? (
                    <div
                      role="region"
                      aria-label="Try free demo selector"
                      className="mt-4 flex flex-wrap items-center gap-2.5 rounded-control border-2 border-ink bg-sun p-3 shadow-button"
                    >
                      <span className="font-sans text-[15px] font-extrabold text-ink">
                        Quick demo:
                      </span>
                      {SAMPLE_PILLS.map((sample) => (
                        <Link
                          key={sample.slug}
                          href={`/r/${sample.slug}`}
                          className="inline-flex min-h-[38px] items-center rounded-tag border-2 border-ink bg-card px-3 py-1 font-mono text-[13px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
                        >
                          {sample.label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setUrl("");
                          setShowDemoSelector(false);
                          inputRef.current?.focus();
                        }}
                        className="inline-flex min-h-[38px] cursor-pointer items-center rounded-tag border-2 border-ink bg-ember px-3 py-1 font-sans text-[14px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
                      >
                        Paste your own URL
                      </button>
                    </div>
                  ) : null}

                  {/* Instant Sample Audits Strip */}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="font-sans text-[16px] font-bold text-ink">
                      Instant samples:
                    </span>
                    {SAMPLE_PILLS.map((sample) => {
                      const doneness = getDoneness(sample.score);
                      return (
                        <Link
                          key={sample.slug}
                          href={`/r/${sample.slug}`}
                          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-tag border-2 border-ink bg-card px-3.5 py-1.5 font-mono text-[14px] font-bold text-ink shadow-button roast-interactive roast-focus-ring"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 rounded-[3px] border-2 border-ink",
                              doneness.squareFillClass
                            )}
                          />
                          <span>{sample.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Right 4.5fr: Interactive Specimen Card */}
                <div className="min-w-0">
                  <SpecimenCard tiltDeg={heroTilt} />
                </div>
              </div>
            </section>

            {/* Section 3: Ink / Sun Ticker Band */}
            <div
              aria-label="Recent audit scores"
              className="w-full overflow-hidden border-y-2 border-ink bg-ink py-4"
            >
              <div
                data-anim="ticker"
                className="flex w-max items-center whitespace-nowrap font-mono text-[15px] font-bold tracking-[0.08em] text-sun sm:text-[16px]"
              >
                {[0, 1].map((loopIdx) => (
                  <div
                    key={loopIdx}
                    aria-hidden={loopIdx === 1 ? true : undefined}
                    className="flex shrink-0 items-center gap-8 pr-8"
                  >
                    {TICKER_ITEMS.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-8">
                        <span>{item}</span>
                        <span aria-hidden="true" className="text-ember">
                          /
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Full Sun-Yellow 4-Pillar Rubric (Asymmetric 2x2 Grid) */}
            <Section id="how-it-works" bg="sun" borderY>
              <div className="max-w-3xl">
                <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
                  The 4-pillar rubric.
                </h2>
                <p className="mt-4 text-[18px] font-medium leading-[1.6] text-ink">
                  Every second above the fold either earns trust or leaks
                  pipeline. We score every landing page against four equally
                  weighted fundamentals.
                </p>
              </div>

              <div className="mt-12 space-y-6">
                {RUBRIC_ROWS.map((row, rowIdx) => (
                  <div
                    key={rowIdx}
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-x-6 lg:gap-y-0"
                  >
                    {row.map((pillar) => (
                      <Card
                        key={pillar.index}
                        surface="card"
                        data-anim="rubric-card"
                        className={cn(
                          "grid grid-cols-1 content-start p-6 sm:p-8 lg:row-span-4 lg:grid-rows-subgrid",
                          pillar.spanClass
                        )}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-display text-[56px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[64px]">
                            {pillar.index}
                          </span>
                          <Tag tone="paper" className="font-mono text-[13px]">
                            {pillar.weight}
                          </Tag>
                        </div>

                        <h3 className="mt-4 self-start font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[28px]">
                          {pillar.name}
                        </h3>

                        <div className="mt-6 flex items-start gap-3 border-t-2 border-ink pt-5 text-[16px] leading-[1.6] sm:text-[17px]">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-tag border-2 border-ink bg-mint text-ink"
                          >
                            <Check className="h-4 w-4 stroke-[3]" />
                          </span>
                          <p className="text-ink">
                            <span className="font-bold">Pass:</span>{" "}
                            {pillar.pass}
                          </p>
                        </div>

                        <div className="mt-4 flex items-start gap-3 text-[16px] leading-[1.6] sm:text-[17px]">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-tag border-2 border-ink bg-ember text-ink"
                          >
                            <X className="h-4 w-4 stroke-[3]" />
                          </span>
                          <p className="text-ink">
                            <span className="font-bold">Fail:</span>{" "}
                            {pillar.fail}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                ))}
              </div>
            </Section>

            {/* Section 5: Recent Sample Teardowns (White, Sun, Paper Cards) */}
            <Section bg="paper" aria-label="Recent sample teardowns">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
                    Recent sample teardowns
                  </h2>
                  <p className="mt-3 max-w-2xl text-[18px] font-medium leading-[1.6] text-ink">
                    Explore complete four-pillar scoring breakdowns and
                    ready-to-ship hero rewrites.
                  </p>
                </div>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {SAMPLE_TEARDOWNS.map((item) => {
                  const doneness = getDoneness(item.score);
                  return (
                    <Link
                      key={item.slug}
                      href={`/r/${item.slug}`}
                      className="block rounded-card roast-focus-ring"
                    >
                      <Card
                        surface={item.surface}
                        interactive
                        data-anim="teardown-card"
                        className="flex h-full flex-col justify-between p-6 sm:p-7"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <span
                              data-anim="score-number"
                              className={cn(
                                "inline-flex items-baseline rounded-tag border-2 px-3 py-1.5 font-display text-[72px] font-extrabold leading-[0.9] tracking-[-0.04em] tabular-nums shadow-button",
                                doneness.numeralChipClass
                              )}
                            >
                              {item.score}
                            </span>

                            <Stamp score={item.score} size="sm" />
                          </div>

                          <p className="mt-6 font-mono text-[15px] font-bold text-ink">
                            {item.domain}
                          </p>

                          <div className="mt-3">
                            <ScoreBar
                              score={item.score}
                              height={12}
                              trackBg={
                                item.surface === "paper" ? "card" : "paper"
                              }
                            />
                          </div>

                          <p className="mt-5 line-clamp-2 text-[17px] leading-[1.6] text-ink">
                            {item.takeaway}
                          </p>
                        </div>

                        <div className="mt-6 border-t-2 border-ink pt-4">
                          <span className="inline-flex items-center gap-2 font-sans text-[17px] font-bold text-ink underline decoration-2 underline-offset-4">
                            <span>Read teardown</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 stroke-[2.5]"
                            />
                          </span>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </Section>

            {/* Section 6: Full Ember Closing CTA */}
            <Section
              bg="ember"
              borderY
              className="border-b-0"
              aria-label="Run a live landing page roast"
            >
              <div className="mx-auto max-w-3xl text-left lg:text-center">
                <h2 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
                  Paste a URL. Get roasted.
                </h2>
                <p className="mt-4 text-[18px] font-medium leading-[1.6] text-ink lg:mx-auto lg:max-w-xl">
                  See exactly what visitors misunderstand in the first five
                  seconds and copy three grounded hero rewrites.
                </p>

                <div className="mt-8">
                  <UrlAuditForm
                    idPrefix="closing"
                    url={url}
                    onUrlChange={handleUrlChange}
                    onSubmit={(e) => handleSubmit(e, "closing")}
                    errorMessage={errorSource === "closing" ? errorMessage : null}
                  />
                </div>
              </div>
            </Section>
          </>
        )}
      </main>

      <Footer />

      <QuotaModal
        reason={quotaModalReason}
        onClose={() => setQuotaModalReason(null)}
        onResetComplete={() =>
          setToastMessage("Starter demo quota reset to 5 roasts")
        }
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
