import { normalizeUrl } from "@/lib/url";
import { FirecrawlProvider } from "./firecrawl";
import { assertSafePublicUrl } from "./ssrf";
import { ScraperError, type ScrapedPage } from "./types";

export const firecrawlProvider = new FirecrawlProvider();

/**
 * Normalizes a landing page URL, enforces SSRF protection, and scrapes
 * above-the-fold content and screenshot metadata using the configured provider.
 */
export async function scrapeLandingPage(rawUrl: string): Promise<ScrapedPage> {
  let normalizedUrl: string;
  try {
    normalizedUrl = normalizeUrl(rawUrl);
  } catch (error) {
    throw new ScraperError(
      "INVALID_DOMAIN",
      error instanceof Error ? error.message : "Invalid landing page URL."
    );
  }

  await assertSafePublicUrl(normalizedUrl);
  return firecrawlProvider.scrape(normalizedUrl);
}

export {
  ScraperError,
  type ScrapedPage,
  type ScraperErrorCode,
  type ScraperProvider,
} from "./types";
