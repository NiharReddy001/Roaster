import { env } from "@/lib/env";
import {
  ScraperError,
  type ScrapedPage,
  type ScraperProvider,
} from "./types";

const FIRECRAWL_API_URL = "https://api.firecrawl.dev/v1/scrape";
const FIRECRAWL_TIMEOUT_MS = 12_000;
const MAX_ABOVE_THE_FOLD_CHARS = 3_500;
const MAX_NAV_LINKS = 10;
const MAX_CTAS = 8;

const CTA_PATTERN =
  /\b(get started|start|try|sign up|signup|book|schedule|request|demo|watch|download|install|deploy|launch|create|build|join|contact|talk to|pricing|explore|learn more|buy|subscribe|upgrade|claim|free|trial)\b/i;

const WAF_ERROR_PATTERN =
  /\b(403|429|cloudflare|captcha|bot protection|waf|access denied|rate limit)\b/i;

interface FirecrawlMetadata {
  title?: string;
  description?: string;
  ogDescription?: string;
  sourceURL?: string;
  url?: string;
  statusCode?: number;
}

interface FirecrawlResponse {
  success?: boolean;
  error?: string;
  data?: {
    markdown?: string;
    screenshot?: string | null;
    metadata?: FirecrawlMetadata;
  };
}

const CAMEL_CASE_ALLOWLIST = new Set([
  "appstore",
  "authzero",
  "calcom",
  "cloudflare",
  "devops",
  "docusign",
  "ecommerce",
  "fintech",
  "github",
  "gitlab",
  "graphql",
  "hubspot",
  "icloud",
  "ipad",
  "iphone",
  "javascript",
  "langchain",
  "linkedin",
  "macos",
  "mailchimp",
  "mongodb",
  "nextjs",
  "onedrive",
  "openai",
  "paypal",
  "postgresql",
  "posthog",
  "powerpoint",
  "quickbooks",
  "reactemail",
  "salesforce",
  "sharepoint",
  "tailwindcss",
  "typescript",
  "wordpress",
  "youtube",
]);

function splitCamelCollisions(text: string): string {
  return text.replace(/\b([a-zA-Z]{4,})\b/g, (word) => {
    if (CAMEL_CASE_ALLOWLIST.has(word.toLowerCase())) {
      return word;
    }
    return word.replace(/([a-z]{3,})([A-Z][a-z]{2,})/g, "$1 $2");
  });
}

export function sanitizeExtractedLine(text: string): string {
  const cleaned = text
    // Strip markdown/unicode footnote markers and trailing numeric footnotes like "banking,1"
    .replace(/\[\^?\d{1,2}\]/g, "")
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]+/g, "")
    .replace(/([a-zA-Z]{2,})([,.])\d{1,2}(?=\s|[.!?;:)\]]|$)/g, "$1$2")
    // Collapse live ticker high-precision floats (e.g., "1.76206144%" -> "1.76%")
    .replace(/(?<!\.)\b(\d+(?:,\d{3})*)\.(\d{2})\d{2,}(%?)(?=\s|[.,!?;:)\]]|$)/g, "$1.$2$3")
    // Deduplicate smashed or adjacent repeated CTA/nav strings ("Sign inSign in" -> "Sign in")
    .replace(/\b([A-Za-z][a-zA-Z]*(?:\s+[A-Za-z][a-zA-Z]*){0,2})\1(?=$|\s|[.,!?;:|])/g, "$1")
    .replace(/\b([A-Z][a-zA-Z]+(?:\s+[A-Za-z][a-zA-Z]*){1,2})\s+\1(?=$|\s|[.,!?;:|])/g, "$1");

  return splitCamelCollisions(cleaned).replace(/[ \t]{2,}/g, " ").trim();
}

function cleanInlineMarkdown(text: string): string {
  const stripped = text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return sanitizeExtractedLine(stripped);
}

function extractFirstH1(markdown: string): string | null {
  const match = markdown.match(/^#\s+(.+)$/m);
  if (!match?.[1]) {
    return null;
  }
  const cleaned = cleanInlineMarkdown(match[1]);
  return cleaned.length > 0 ? cleaned : null;
}

function extractMarkdownLinkLabels(text: string): string[] {
  const linkRegex = /(!?)\[([^\]\n]+)\]\(([^)\s]+(?:\s+"[^"]*")?)\)/g;
  const labels: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match[1] === "!") {
      continue;
    }
    const label = cleanInlineMarkdown(match[2]);
    if (label.length >= 2 && label.length <= 60) {
      labels.push(label);
    }
  }

  return labels;
}

function extractNavLinks(markdown: string): string[] {
  const h1Index = markdown.search(/^#\s+/m);
  const topRegion =
    h1Index > 0
      ? markdown.slice(0, h1Index)
      : markdown.split(/\r?\n/).slice(0, 40).join("\n");

  const unique: string[] = [];
  const seen = new Set<string>();

  for (const label of extractMarkdownLinkLabels(topRegion)) {
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(label);
      if (unique.length >= MAX_NAV_LINKS) {
        break;
      }
    }
  }

  return unique;
}

function extractCtas(markdown: string): string[] {
  const heroRegion = markdown.slice(0, 5_000);
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const label of extractMarkdownLinkLabels(heroRegion)) {
    if (!CTA_PATTERN.test(label)) {
      continue;
    }
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(label);
      if (unique.length >= MAX_CTAS) {
        break;
      }
    }
  }

  return unique;
}

function formatAboveTheFoldText(markdown: string): string {
  const sanitizedLines = markdown
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => sanitizeExtractedLine(line));

  return sanitizedLines
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_ABOVE_THE_FOLD_CHARS);
}

export class FirecrawlProvider implements ScraperProvider {
  async scrape(normalizedUrl: string): Promise<ScrapedPage> {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, FIRECRAWL_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(FIRECRAWL_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.FIRECRAWL_API_KEY}`,
        },
        body: JSON.stringify({
          url: normalizedUrl,
          formats: ["markdown", "screenshot"],
          onlyMainContent: false,
        }),
        signal: controller.signal,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === "AbortError" || error.name === "TimeoutError")
      ) {
        throw new ScraperError(
          "TIMEOUT",
          `Scrape request timed out after ${FIRECRAWL_TIMEOUT_MS}ms.`
        );
      }
      throw new ScraperError(
        "SCRAPE_FAILED",
        error instanceof Error
          ? `Firecrawl request failed: ${error.message}`
          : "Firecrawl request failed."
      );
    } finally {
      clearTimeout(timer);
    }

    if (response.status === 403 || response.status === 429) {
      throw new ScraperError(
        "BLOCKED_BY_WAF",
        `Target or scraper blocked with HTTP ${response.status}.`,
        response.status
      );
    }

    let payload: FirecrawlResponse;
    try {
      payload = (await response.json()) as FirecrawlResponse;
    } catch {
      throw new ScraperError(
        "SCRAPE_FAILED",
        `Firecrawl returned invalid JSON (HTTP ${response.status}).`,
        response.status
      );
    }

    if (!response.ok || !payload.success || !payload.data) {
      const errorMessage = payload.error ?? `Firecrawl failed with HTTP ${response.status}.`;
      const targetStatus = payload.data?.metadata?.statusCode;
      if (
        targetStatus === 403 ||
        targetStatus === 429 ||
        WAF_ERROR_PATTERN.test(errorMessage)
      ) {
        throw new ScraperError(
          "BLOCKED_BY_WAF",
          errorMessage,
          targetStatus ?? response.status
        );
      }
      throw new ScraperError("SCRAPE_FAILED", errorMessage, response.status);
    }

    const { markdown = "", screenshot = null, metadata } = payload.data;
    if (
      (metadata?.statusCode === 403 || metadata?.statusCode === 429) &&
      markdown.trim().length < 100
    ) {
      throw new ScraperError(
        "BLOCKED_BY_WAF",
        `Target site returned HTTP ${metadata.statusCode}.`,
        metadata.statusCode
      );
    }

    const h1 = extractFirstH1(markdown);
    const rawTitle =
      metadata?.title?.trim() || h1 || new URL(normalizedUrl).hostname;
    const title = sanitizeExtractedLine(rawTitle) || new URL(normalizedUrl).hostname;
    const rawMetaDescription =
      metadata?.description?.trim() ||
      metadata?.ogDescription?.trim() ||
      null;
    const metaDescription = rawMetaDescription
      ? sanitizeExtractedLine(rawMetaDescription) || null
      : null;
    const finalUrl = metadata?.sourceURL?.trim() || metadata?.url?.trim() || normalizedUrl;

    return {
      url: normalizedUrl,
      finalUrl,
      title,
      metaDescription,
      h1,
      aboveTheFoldText: formatAboveTheFoldText(markdown),
      ctas: extractCtas(markdown),
      navLinks: extractNavLinks(markdown),
      screenshotUrl: screenshot ?? null,
      scrapedAt: new Date().toISOString(),
    };
  }
}
