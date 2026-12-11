import { env } from "@/lib/env";
import {
  ScraperError,
  type ScrapedPage,
  type ScraperProvider,
} from "./types";

const FIRECRAWL_API_URL = "https://api.firecrawl.dev/v2/scrape";
const FIRECRAWL_TIMEOUT_MS = 12_000;
const NATIVE_FETCH_TIMEOUT_MS = 8_000;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAX_ABOVE_THE_FOLD_CHARS = 3_500;
const MAX_NAV_LINKS = 10;
const MAX_CTAS = 8;

const CTA_PATTERN =
  /\b(get started|start|try|sign up|signup|book|schedule|request|demo|watch|download|install|deploy|launch|create|build|join|contact|talk to|pricing|explore|learn more|buy|subscribe|upgrade|claim|free|trial)\b/i;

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
    html?: string;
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

  return splitCamelCollisions(cleaned)
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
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

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const n = Number.parseInt(hex, 16);
      return Number.isFinite(n) ? String.fromCharCode(n) : "";
    })
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : "";
    });
}

function stripHtmlTags(html: string): string {
  const spaced = html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(
      /<\/?(?:span|a|strong|em|b|i|small|mark|div|p|h[1-6]|li|section|header|footer|button|label|td|th)[^>]*>/gi,
      " "
    )
    .replace(/<[^>]+>/g, " ");

  return decodeHtmlEntities(spaced)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function parseScrapedPageFromHtml(
  html: string,
  normalizedUrl: string,
  finalUrl: string
): ScrapedPage {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDescMatch =
    html.match(
      /<meta[^>]+(?:name=["']description["']|property=["']og:description["'])[^>]+content=["']([^"']*)["'][^>]*>/i
    ) ||
    html.match(
      /<meta[^>]+content=["']([^"']*)["'][^>]+(?:name=["']description["']|property=["']og:description["'])[^>]*>/i
    );

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1Match?.[1]
    ? sanitizeExtractedLine(stripHtmlTags(h1Match[1])) || null
    : null;

  const rawTitle = titleMatch?.[1]
    ? stripHtmlTags(titleMatch[1])
    : h1 || new URL(normalizedUrl).hostname;
  const title =
    sanitizeExtractedLine(rawTitle) || new URL(normalizedUrl).hostname;

  const rawMeta = metaDescMatch?.[1] ? decodeHtmlEntities(metaDescMatch[1]) : null;
  const metaDescription = rawMeta
    ? sanitizeExtractedLine(rawMeta) || null
    : null;

  // Extract headings (h1-h3) and visible body copy
  const cleanedHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ");

  const headingMatches = [...cleanedHtml.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((m) => sanitizeExtractedLine(stripHtmlTags(m[1] ?? "")))
    .filter(Boolean);

  const bodyMatch = cleanedHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = sanitizeExtractedLine(
    stripHtmlTags(bodyMatch?.[1] ?? cleanedHtml)
  );

  const combinedText = [
    ...headingMatches.slice(0, 6),
    bodyText,
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, MAX_ABOVE_THE_FOLD_CHARS);

  const ctas: string[] = [];
  const ctaSeen = new Set<string>();
  const actionMatches = [
    ...cleanedHtml.matchAll(/<(?:button|a)\b[^>]*>([\s\S]*?)<\/(?:button|a)>/gi),
  ];
  for (const match of actionMatches) {
    const label = sanitizeExtractedLine(stripHtmlTags(match[1] ?? ""));
    if (label.length < 2 || label.length > 60 || !CTA_PATTERN.test(label)) {
      continue;
    }
    const key = label.toLowerCase();
    if (!ctaSeen.has(key)) {
      ctaSeen.add(key);
      ctas.push(label);
      if (ctas.length >= MAX_CTAS) {
        break;
      }
    }
  }

  const navMatch = cleanedHtml.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/i);
  const navLinks: string[] = [];
  const navSeen = new Set<string>();
  if (navMatch?.[1]) {
    for (const match of navMatch[1].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
      const label = sanitizeExtractedLine(stripHtmlTags(match[1] ?? ""));
      if (label.length < 2 || label.length > 60) {
        continue;
      }
      const key = label.toLowerCase();
      if (!navSeen.has(key)) {
        navSeen.add(key);
        navLinks.push(label);
        if (navLinks.length >= MAX_NAV_LINKS) {
          break;
        }
      }
    }
  }

  return {
    url: normalizedUrl,
    finalUrl,
    title,
    metaDescription,
    h1,
    aboveTheFoldText: combinedText,
    ctas,
    navLinks,
    screenshotUrl: null,
    scrapedAt: new Date().toISOString(),
  };
}

async function nativeFetchFallback(normalizedUrl: string): Promise<ScrapedPage> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, NATIVE_FETCH_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(normalizedUrl, {
      method: "GET",
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: controller.signal,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "AbortError" || error.name === "TimeoutError")
    ) {
      throw new ScraperError(
        "TIMEOUT",
        `Fallback fetch timed out after ${NATIVE_FETCH_TIMEOUT_MS}ms.`
      );
    }
    throw new ScraperError(
      "SCRAPE_FAILED",
      error instanceof Error
        ? `Fallback fetch failed: ${error.message}`
        : "Fallback fetch failed."
    );
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 403 || response.status === 429) {
    throw new ScraperError(
      "BLOCKED_BY_WAF",
      `Target site blocked fallback fetch with HTTP ${response.status}.`,
      response.status
    );
  }

  if (!response.ok) {
    throw new ScraperError(
      "SCRAPE_FAILED",
      `Target site returned HTTP ${response.status}.`,
      response.status
    );
  }

  const html = await response.text();
  if (!html || html.trim().length < 50) {
    throw new ScraperError(
      "SCRAPE_FAILED",
      "Target site returned an empty HTML response."
    );
  }

  return parseScrapedPageFromHtml(
    html,
    normalizedUrl,
    response.url || normalizedUrl
  );
}

export class FirecrawlProvider implements ScraperProvider {
  async scrape(normalizedUrl: string): Promise<ScrapedPage> {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, FIRECRAWL_TIMEOUT_MS);

    let response: Response | null = null;
    try {
      response = await fetch(FIRECRAWL_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.FIRECRAWL_API_KEY}`,
        },
        body: JSON.stringify({
          url: normalizedUrl,
          formats: ["markdown", "html"],
          onlyMainContent: false,
        }),
        signal: controller.signal,
      });
    } catch (error) {
      console.error("[firecrawl] Request error, using native fetch fallback:", error);
      return nativeFetchFallback(normalizedUrl);
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error(
        `[firecrawl] Non-2xx HTTP ${response.status} for ${normalizedUrl}:`,
        errorBody
      );
      return nativeFetchFallback(normalizedUrl);
    }

    let payload: FirecrawlResponse;
    try {
      payload = (await response.json()) as FirecrawlResponse;
    } catch (error) {
      console.error("[firecrawl] Invalid JSON response, using fallback:", error);
      return nativeFetchFallback(normalizedUrl);
    }

    if (!payload.success || !payload.data) {
      console.error("[firecrawl] Unsuccessful payload, using fallback:", payload);
      return nativeFetchFallback(normalizedUrl);
    }

    const { markdown = "", html = "", screenshot = null, metadata } = payload.data;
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

    if (!markdown.trim() && html.trim()) {
      const finalUrl =
        metadata?.sourceURL?.trim() || metadata?.url?.trim() || normalizedUrl;
      return parseScrapedPageFromHtml(html, normalizedUrl, finalUrl);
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
