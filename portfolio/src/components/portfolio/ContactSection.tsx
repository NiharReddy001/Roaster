import { Section } from "@/components/ui/Section";
import { SITE_PLACEHOLDERS } from "@/lib/placeholders";
import { ContactForm } from "./ContactForm";

export function ContactSection() {
  return (
    <Section
      id="contact"
      bg="ember"
      borderY
      className="border-b-0"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-2xl">
        <h2
          id="contact-heading"
          className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink"
        >
          Paste a URL. Get roasted.
        </h2>
        <p className="mt-4 text-[18px] font-medium leading-[1.6] text-ink">
          Send me your landing page and I&apos;ll reply with three concrete
          fixes. Free.
        </p>

        <div className="mt-8">
          <ContactForm />
        </div>

        <p className="mt-5 font-mono text-[15px] font-bold text-ink">
          Or email me:{" "}
          <a
            href={`mailto:${SITE_PLACEHOLDERS.email}`}
            className="rounded-tag px-1 underline decoration-2 underline-offset-4 roast-focus-ring"
          >
            {SITE_PLACEHOLDERS.email}
          </a>
        </p>
      </div>
    </Section>
  );
}
