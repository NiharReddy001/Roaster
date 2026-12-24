import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { audits, type NewAudit } from "@/db/schema";
import type { AuditResult } from "@/lib/ai/schema";
import type { ScrapedPage } from "@/lib/scraper/types";
import { hashUrl, normalizeUrl } from "@/lib/url";

interface PresetSeedDefinition {
  slug: string;
  targetUrl: string;
  scrapedData: ScrapedPage;
  auditResult: AuditResult;
}

const PRESET_SEEDS: PresetSeedDefinition[] = [
  {
    slug: "resend-com-preset",
    targetUrl: "https://resend.com",
    scrapedData: {
      url: "https://resend.com",
      finalUrl: "https://resend.com",
      title: "Resend · Email for developers",
      metaDescription:
        "The best way to reach humans instead of spam folders. Deliver transactional and marketing emails at scale.",
      h1: "Email for developers",
      aboveTheFoldText: [
        "Email for developers",
        "The best way to reach humans instead of spam folders. Deliver transactional and marketing emails at scale.",
        "Build, test, and send transactional emails using clean REST APIs and official SDKs for Node.js, Python, Go, and React Email.",
        "Trusted by engineering teams at Warner Bros, Raycast, Supabase, and Linear.",
        "Get Started | Documentation",
      ].join("\n\n"),
      ctas: ["Get Started", "Documentation"],
      navLinks: [
        "Features",
        "Company",
        "Blog",
        "Docs",
        "Pricing",
        "Log In",
        "Get Started",
      ],
      screenshotUrl: null,
      scrapedAt: "2026-12-01T00:00:00.000Z",
    },
    auditResult: {
      overallScore: 78,
      verdict:
        "Resend knows exactly who it's talking to, then fumbles the button. 'Get Started' tells nobody what happens next.",
      priorityPillarKey: "cta-friction",
      pillars: [
        {
          key: "5-second-clarity",
          name: "5-Second Clarity",
          score: 88,
          quote: "Email for developers",
          quoteKind: "strong",
          roast: "Three words, zero fluff. Rare discipline on the internet.",
          explanation:
            "The H1 nails category and buyer immediately. Pairing it with transactional scope removes any lingering guesswork.",
          fix: "Add 'Transactional & marketing' right below the H1 so scope is unmistakable.",
        },
        {
          key: "value-specificity",
          name: "Value Specificity",
          score: 74,
          quote: "The best way to reach humans instead of spam folders.",
          quoteKind: "flagged",
          roast: "'At scale' and 'best way' are doing all the heavy lifting here.",
          explanation:
            "Inbox placement is the right hook, yet the subcopy skips concrete delivery metrics, webhook speed, or free-tier allowances.",
          fix: "State your concrete free monthly email allowance and DKIM/webhook features upfront.",
        },
        {
          key: "cta-friction",
          name: "CTA Friction",
          score: 68,
          quote: "Get Started",
          quoteKind: "flagged",
          roast: "Your CTA says 'Get Started'. Started what?",
          explanation:
            "Repeating 'Get Started' in both the navbar and hero forces developers to click blindly before knowing if a card is required.",
          fix: "Replace 'Get Started' with 'Get free API key' and note no-card signup.",
        },
        {
          key: "trust-signals",
          name: "Trust Signals",
          score: 82,
          quote:
            "Trusted by engineering teams at Warner Bros, Raycast, Supabase, and Linear.",
          quoteKind: "strong",
          roast: "Namedrop game is strong—developers actually respect these logos.",
          explanation:
            "High-signal engineering logos establish credibility fast, though adding compliance or uptime stats would close enterprise doubts.",
          fix: "Surface SOC 2 status or API uptime right beside the customer logos.",
        },
      ],
      rewrites: [
        {
          angle: "Outcome-Focused",
          headline: "Send transactional emails built to reach human inboxes",
          subheadline:
            "Deliver transactional and marketing emails with React Email templates, clean REST APIs, and 3,000 free monthly emails included.",
          primaryCta: "Send your first email",
          secondaryCta: "Documentation",
          whyItConvertsBetter:
            "Ties the API directly to inbox delivery without inventing numbers and replaces vague 'Get Started' friction.",
        },
        {
          angle: "Developer-Direct",
          headline: "Email API with Node.js, Python, Go, and React Email",
          subheadline:
            "Build, test, and send transactional emails with official SDKs and sandbox preview mode in one developer workflow.",
          primaryCta: "Get free API key",
          secondaryCta: "Documentation",
          whyItConvertsBetter:
            "Leads with the exact languages and React Email stack already proven on the page and names a concrete developer action.",
        },
        {
          angle: "Pain-Point Driven",
          headline: "Keep transactional emails out of spam folders",
          subheadline:
            "Stop wrestling brittle mail relays—ship transactional and marketing emails over clean REST APIs trusted by Raycast, Supabase, and Linear.",
          primaryCta: "Start sending free",
          secondaryCta: "Documentation",
          whyItConvertsBetter:
            "Focuses immediately on the spam-folder pain already mentioned in the meta description while keeping claims strictly grounded.",
        },
      ],
    },
  },
  {
    slug: "cal-com-preset",
    targetUrl: "https://cal.com",
    scrapedData: {
      url: "https://cal.com",
      finalUrl: "https://cal.com",
      title: "Cal.com | Open Scheduling Infrastructure",
      metaDescription:
        "Scheduling infrastructure for everyone. Meet Cal.com, the event-juggling scheduler for teams, developers, and enterprises.",
      h1: "Scheduling infrastructure for everyone.",
      aboveTheFoldText: [
        "Scheduling infrastructure for everyone.",
        "Meet Cal.com, the event-juggling scheduler for everyone. Focus on meeting, not making meetings. Free for individuals.",
        "Connect Google Calendar, Outlook, Zoom, and Stripe or self-host open-source scheduling with full API control.",
        "Get started | Book a demo",
      ].join("\n\n"),
      ctas: ["Get started", "Book a demo"],
      navLinks: [
        "Solutions",
        "Enterprise",
        "Developers",
        "Pricing",
        "Docs",
        "Login",
        "Sign up",
      ],
      screenshotUrl: null,
      scrapedAt: "2026-12-01T00:00:00.000Z",
    },
    auditResult: {
      overallScore: 68,
      verdict:
        "Trying to talk to solo freelancers, developers, and Fortune 500s in seven words means nobody feels spoken to. Also, 'event-juggling' burns half the subhead on a pun.",
      priorityPillarKey: "value-specificity",
      pillars: [
        {
          key: "5-second-clarity",
          name: "5-Second Clarity",
          score: 70,
          quote: "Scheduling infrastructure for everyone.",
          quoteKind: "flagged",
          roast: "'For everyone' is polite code for 'we refused to pick an ICP'.",
          explanation:
            "Visitors know it's scheduling, but can't immediately tell if it's a Calendly link or an embeddable developer API.",
          fix: "Name your primary buyer and open-source API moat directly in the headline.",
        },
        {
          key: "value-specificity",
          name: "Value Specificity",
          score: 64,
          quote:
            "Meet Cal.com, the event-juggling scheduler for everyone. Focus on meeting, not making meetings.",
          quoteKind: "flagged",
          roast: "Cute wordplay, zero specifics on routing, embeds, or self-hosting.",
          explanation:
            "Clever phrasing eats prime hero real estate while hiding the actual differentiators: open-source self-hosting, Stripe payments, and API control.",
          fix: "Lead the subheadline with self-hosting, calendar sync, and API control.",
        },
        {
          key: "cta-friction",
          name: "CTA Friction",
          score: 72,
          quote: "Get started",
          quoteKind: "flagged",
          roast: "Still 'Get started', even though solo accounts are literally free.",
          explanation:
            "The body copy mentions 'Free for individuals', yet the main button stays generic instead of letting users claim a link.",
          fix: "Change the primary CTA to 'Claim your free link'.",
        },
        {
          key: "trust-signals",
          name: "Trust Signals",
          score: 66,
          quote: "None found above the fold",
          quoteKind: "flagged",
          roast: "Zero logos, zero user counts, zero compliance badges above the fold.",
          explanation:
            "Enterprise buyers looking at 'Book a demo' see no customer proof, security posture, or open-source traction before scrolling.",
          fix: "Add customer logos, GitHub stars, or SOC 2 badges right under the CTAs.",
        },
      ],
      rewrites: [
        {
          angle: "Outcome-Focused",
          headline: "Open-source scheduling for teams, developers, and solo users",
          subheadline:
            "Sync Google Calendar, Outlook, Zoom, and Stripe payments in one scheduler—free for individuals, with transparent team plans for groups.",
          primaryCta: "Claim your free link",
          secondaryCta: "Book a demo",
          whyItConvertsBetter:
            "Surfaces real integrations and free individual pricing upfront while replacing 'Get started' with link ownership.",
        },
        {
          angle: "Developer-Direct",
          headline: "Open-source scheduling infrastructure with full API control",
          subheadline:
            "Self-host or run in the cloud with Google Calendar, Outlook, Zoom, and Stripe integrations plus REST API and webhook docs.",
          primaryCta: "Create free account",
          secondaryCta: "Book a demo",
          whyItConvertsBetter:
            "Puts Cal.com's strongest technical differentiator—self-hosting and API control—at the very top instead of burying it.",
        },
        {
          angle: "Pain-Point Driven",
          headline: "Stop paying per-seat for scheduling you cannot self-host",
          subheadline:
            "Switch to open-source scheduling with full API control, Zoom and Stripe support, and free individual plans with simple calendar import.",
          primaryCta: "Claim your free link",
          secondaryCta: "Book a demo",
          whyItConvertsBetter:
            "Calls out rigid closed-source scheduling lock-in and gives individuals an immediate zero-cost entry point.",
        },
      ],
    },
  },
  {
    slug: "posthog-com-preset",
    targetUrl: "https://posthog.com",
    scrapedData: {
      url: "https://posthog.com",
      finalUrl: "https://posthog.com",
      title: "PostHog - How developers build successful products",
      metaDescription:
        "The single platform to analyze, test, observe, and deploy new features. Product analytics, session replay, feature flags, and A/B testing.",
      h1: "How developers build successful products",
      aboveTheFoldText: [
        "How developers build successful products",
        "The single platform to analyze, test, observe, and deploy new features. Product analytics, session replay, feature flags, A/B testing, and surveys built for engineers.",
        "Start for free with 1M monthly events, 5,000 session recordings, and 1M feature flag requests—no credit card required.",
        "Trusted by Y Combinator, Airbus, Supabase, and Hasura.",
        "Get started - free | Schedule a demo",
      ].join("\n\n"),
      ctas: ["Get started - free", "Schedule a demo"],
      navLinks: [
        "Product",
        "Pricing",
        "Docs",
        "Community",
        "Company",
        "Sign in",
        "Get started - free",
      ],
      screenshotUrl: null,
      scrapedAt: "2026-12-01T00:00:00.000Z",
    },
    auditResult: {
      overallScore: 74,
      verdict:
        "PostHog backs its free tier with real numbers, then hides the actual product behind a headline that sounds like an O'Reilly book title.",
      priorityPillarKey: "5-second-clarity",
      pillars: [
        {
          key: "5-second-clarity",
          name: "5-Second Clarity",
          score: 64,
          quote: "How developers build successful products",
          quoteKind: "flagged",
          roast: "Is this a SaaS product or a Medium essay from 2019?",
          explanation:
            "The H1 never says what PostHog actually is. Visitors have to read the subheadline to discover analytics, replay, and flags.",
          fix: "Put 'Product analytics, session replay, and feature flags' into the H1.",
        },
        {
          key: "value-specificity",
          name: "Value Specificity",
          score: 84,
          quote:
            "Start for free with 1M monthly events, 5,000 session recordings, and 1M feature flag requests—no credit card required.",
          quoteKind: "strong",
          roast: "Hard numbers and no-card pricing. More SaaS pages should copy this.",
          explanation:
            "Explicit monthly event and recording allowances eliminate pricing anxiety immediately.",
          fix: "Keep those exact numbers prominent and mention SDK install speed if verified.",
        },
        {
          key: "cta-friction",
          name: "CTA Friction",
          score: 72,
          quote: "Get started - free",
          quoteKind: "flagged",
          roast: "Adding '- free' helps, yet 'Get started' still hides the first step.",
          explanation:
            "Engineers want to know whether they're installing a snippet or entering a sales funnel.",
          fix: "Change the primary CTA to 'Start free with 1M events'.",
        },
        {
          key: "trust-signals",
          name: "Trust Signals",
          score: 76,
          quote: "Trusted by Y Combinator, Airbus, Supabase, and Hasura.",
          quoteKind: "flagged",
          roast: "Good logo mix, though adding customer scale or open-source proof helps.",
          explanation:
            "Y Combinator, Airbus, and Supabase signal strong adoption across startups and larger teams.",
          fix: "Pair the logo bar with a concrete customer count or open-source stat.",
        },
      ],
      rewrites: [
        {
          angle: "Outcome-Focused",
          headline: "Analytics, session replay, and feature flags in one platform",
          subheadline:
            "Analyze, test, observe, and deploy features for engineers—free for 1M monthly events, 5,000 recordings, and 1M flag requests.",
          primaryCta: "Start free with 1M events",
          secondaryCta: "Schedule a demo",
          whyItConvertsBetter:
            "Moves the real product capabilities into the headline and puts the massive free tier inside the button.",
        },
        {
          angle: "Developer-Direct",
          headline: "Product analytics, replay, flags, A/B testing, and surveys",
          subheadline:
            "Built for engineers with 1M free monthly events, 5,000 session recordings, and 1M flag requests—no credit card required.",
          primaryCta: "Install SDK free",
          secondaryCta: "Schedule a demo",
          whyItConvertsBetter:
            "Replaces the vague manifesto H1 with the five exact tools engineers get on signup.",
        },
        {
          angle: "Pain-Point Driven",
          headline: "One platform for analytics, replay, flags, and A/B tests",
          subheadline:
            "Stop juggling separate trackers—get 1M monthly events, 5,000 recordings, and 1M feature flag requests free with no credit card.",
          primaryCta: "Start free with 1M events",
          secondaryCta: "Schedule a demo",
          whyItConvertsBetter:
            "Frames the single-platform advantage directly around the scraped free-tier allowances already on the page.",
        },
      ],
    },
  },
];

async function seed(): Promise<void> {
  const rows: NewAudit[] = PRESET_SEEDS.map((preset) => {
    const normalizedUrl = normalizeUrl(preset.targetUrl);
    const urlHash = hashUrl(normalizedUrl);

    return {
      slug: preset.slug,
      targetUrl: preset.targetUrl,
      normalizedUrl,
      urlHash,
      status: "completed",
      overallScore: preset.auditResult.overallScore,
      scrapedData: preset.scrapedData,
      auditResult: preset.auditResult,
      isPreset: true,
    };
  });

  await db
    .insert(audits)
    .values(rows)
    .onConflictDoUpdate({
      target: audits.slug,
      set: {
        targetUrl: sql`excluded.target_url`,
        normalizedUrl: sql`excluded.normalized_url`,
        urlHash: sql`excluded.url_hash`,
        status: sql`excluded.status`,
        overallScore: sql`excluded.overall_score`,
        scrapedData: sql`excluded.scraped_data`,
        auditResult: sql`excluded.audit_result`,
        isPreset: sql`excluded.is_preset`,
      },
    });

  const seededPresets = await db
    .select({ slug: audits.slug, overallScore: audits.overallScore })
    .from(audits)
    .where(eq(audits.isPreset, true));

  console.log(`Seeded presets (${seededPresets.length} rows):`);
  for (const row of seededPresets) {
    console.log(`  - ${row.slug} (score: ${row.overallScore})`);
  }
}

seed().catch((error) => {
  console.error("Failed to seed database presets:", error);
  process.exitCode = 1;
});
