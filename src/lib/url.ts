import { createHash } from "node:crypto";

const TRACKING_QUERY_PARAMS = new Set(["ref", "fbclid", "gclid"]);
const EXPLICIT_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const NON_HTTP_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Normalizes a user-supplied landing page URL for consistent caching and scraping.
 * Prepends https:// when no scheme is provided, lowercases the hostname, removes
 * tracking query parameters and hash fragments, and trims root trailing slashes.
 */
export function normalizeUrl(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("URL cannot be empty.");
  }

  let candidate = trimmed;
  if (!EXPLICIT_SCHEME_REGEX.test(candidate)) {
    if (NON_HTTP_SCHEME_REGEX.test(candidate)) {
      throw new Error("Only http:// and https:// URLs are supported.");
    }
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`Invalid URL: "${rawInput}"`);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: "${parsed.protocol}"`);
  }

  if (!parsed.hostname) {
    throw new Error("URL must include a valid hostname.");
  }

  parsed.hash = "";

  const paramKeys = [...parsed.searchParams.keys()];
  for (const key of paramKeys) {
    const lowerKey = key.toLowerCase();
    if (lowerKey.startsWith("utm_") || TRACKING_QUERY_PARAMS.has(lowerKey)) {
      parsed.searchParams.delete(key);
    }
  }

  const pathname = parsed.pathname === "/" ? "" : parsed.pathname;
  return `${parsed.origin}${pathname}${parsed.search}`;
}

/**
 * Returns a lowercase SHA-256 hex digest of a normalized URL.
 */
export function hashUrl(normalizedUrl: string): string {
  return createHash("sha256").update(normalizedUrl).digest("hex").toLowerCase();
}
