"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";

interface FormErrors {
  url?: string;
  email?: string;
}

function normalizeDisplayUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function ContactForm() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedUrl = url.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUrl) {
      nextErrors.url = "Enter your landing page URL (for example yourapp.com).";
    } else {
      try {
        const parsed = new URL(normalizeDisplayUrl(trimmedUrl));
        if (!parsed.hostname.includes(".")) {
          nextErrors.url = "Enter a valid domain name.";
        }
      } catch {
        nextErrors.url = "Enter a valid landing page URL.";
      }
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address so I can reply.";
    }

    if (nextErrors.url || nextErrors.email) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const normalizedUrl = normalizeDisplayUrl(trimmedUrl);
    const subject = `Landing page roast: ${normalizedUrl}`;
    const bodyLines = [
      `Landing page URL: ${normalizedUrl}`,
      `Reply email: ${trimmedEmail}`,
      notes.trim() ? `What feels off:\n${notes.trim()}` : null,
    ].filter((line): line is string => line !== null);

    // Swap this mailto redirect with a Formspree or Resend POST request when ready.
    const mailtoHref = `mailto:${SITE_PLACEHOLDERS.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join("\n\n"))}`;

    window.location.href = mailtoHref;
  }

  const errorList = [errors.url, errors.email].filter(
    (msg): msg is string => Boolean(msg)
  );

  return (
    <Card surface="card" data-anim="contact-form" className="p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="contact-url"
            className="block font-sans text-[16px] font-bold text-ink"
          >
            Your landing page URL
          </label>
          <div
            className={cn(
              "mt-2 flex min-h-[52px] items-center gap-2 rounded-control border-2 bg-card px-3.5 transition-colors duration-150",
              errors.url ? "border-ember" : "border-ink"
            )}
          >
            <span
              aria-hidden="true"
              className="shrink-0 select-none font-mono text-[14px] font-bold text-ink/70"
            >
              https://
            </span>
            <input
              id="contact-url"
              name="url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (errors.url) {
                  setErrors((prev) => ({ ...prev, url: undefined }));
                }
              }}
              placeholder="yourapp.com"
              autoComplete="url"
              aria-invalid={Boolean(errors.url) || undefined}
              className="min-h-[44px] min-w-0 flex-1 border-0 bg-transparent font-mono text-[15px] font-semibold text-ink placeholder:font-normal placeholder:text-ink/50 focus:outline-none sm:text-[16px]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block font-sans text-[16px] font-bold text-ink"
          >
            Your email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="you@company.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email) || undefined}
            className={cn(
              "mt-2 min-h-[52px] w-full rounded-control border-2 bg-card px-3.5 font-sans text-[17px] font-medium text-ink placeholder:font-normal placeholder:text-ink/50 transition-colors duration-150",
              errors.email ? "border-ember" : "border-ink"
            )}
          />
        </div>

        <div>
          <label
            htmlFor="contact-notes"
            className="block font-sans text-[16px] font-bold text-ink"
          >
            What feels off?{" "}
            <span className="font-normal text-ink/75">(optional)</span>
          </label>
          <textarea
            id="contact-notes"
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Low signups, unclear hero, generic template look..."
            className="mt-2 w-full rounded-control border-2 border-ink bg-card px-3.5 py-3 font-sans text-[17px] font-medium text-ink placeholder:font-normal placeholder:text-ink/50"
          />
        </div>

        {errorList.length > 0 ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-control border-2 border-ink border-l-[6px] border-l-ember bg-card px-4 py-3 text-[16px] font-semibold text-ink shadow-button"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-ember"
            />
            <div className="space-y-1">
              {errorList.map((msg) => (
                <p key={msg}>{msg}</p>
              ))}
            </div>
          </div>
        ) : null}

        <Button
          type="submit"
          variant="ink"
          size="lg"
          className="w-full sm:w-auto"
        >
          <span>Send me the roast</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
        </Button>
      </form>
    </Card>
  );
}
