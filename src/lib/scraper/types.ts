export interface ScrapedPage {
  url: string;
  finalUrl: string;
  title: string;
  metaDescription: string | null;
  h1: string | null;
  aboveTheFoldText: string;
  ctas: string[];
  navLinks: string[];
  screenshotUrl: string | null;
  scrapedAt: string;
}

export type ScraperErrorCode =
  | "INVALID_DOMAIN"
  | "SSRF_BLOCKED"
  | "BLOCKED_BY_WAF"
  | "TIMEOUT"
  | "SCRAPE_FAILED";

export class ScraperError extends Error {
  readonly code: ScraperErrorCode;
  readonly statusCode?: number;

  constructor(code: ScraperErrorCode, message: string, statusCode?: number) {
    super(message);
    this.name = "ScraperError";
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface ScraperProvider {
  scrape(normalizedUrl: string): Promise<ScrapedPage>;
}
