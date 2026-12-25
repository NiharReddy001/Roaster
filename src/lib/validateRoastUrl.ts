/**
 * Shared client-safe URL validation & normalization helper for live roast forms.
 * Mirrors the server's `normalizeUrl` and `assertSafePublicUrl` expectations
 * without importing Node-only modules (`node:dns`, `node:net`, `node:crypto`).
 */

import {
  FREE_DEMO_LIMIT_COPY,
  FREE_DEMO_ROASTS_COUNT,
  NO_CARD_COPY,
  STARTER_ROASTS_COUNT,
} from "@/lib/scoring-metadata";

export const FREE_LIVE_ROAST_LIMIT = FREE_DEMO_ROASTS_COUNT;
export const STARTER_FREE_ROAST_LIMIT = STARTER_ROASTS_COUNT;

export const ROAST_FORM_HELPER_COPY = `${FREE_DEMO_LIMIT_COPY} · ${NO_CARD_COPY} · Ready in about 30s`;

export const SAMPLE_TEARDOWNS = [
  { label: "Resend · 78", demoLabel: "Resend teardown (78)", score: 78, slug: "resend-com-preset" },
  { label: "Cal.com · 68", demoLabel: "Cal.com teardown (68)", score: 68, slug: "cal-com-preset" },
  { label: "PostHog · 74", demoLabel: "PostHog teardown (74)", score: 74, slug: "posthog-com-preset" },
] as const;

export type RoastUrlValidationResult =
  | { ok: true; normalizedUrl: string; displayDomain: string }
  | { ok: false; message: string };

const EXPLICIT_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const NON_HTTP_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:(?!\d)/;
const TRACKING_QUERY_PARAMS = new Set(["ref", "fbclid", "gclid"]);
const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const HOSTNAME_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const TLD_REGEX = /^(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/i;

function isBlockedIpv4(host: string): boolean | null {
  const match = IPV4_REGEX.exec(host);
  if (!match) {
    return null;
  }

  const octets = match.slice(1).map(Number);
  if (octets.some((o) => o < 0 || o > 255)) {
    return true;
  }

  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true;

  return false;
}

function isBlockedHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  );
}

/**
 * Strips a leading `http://` or `https://` scheme (including accidentally doubled
 * prefixes like `https://https://`) if used with a fixed visual protocol prefix.
 */
export function stripLeadingProtocol(rawInput: string): string {
  return rawInput.replace(/^(?:https?:\/\/)+/i, "");
}

/**
 * Validates and normalizes a user-entered landing page URL before calling
 * `POST /api/audit`. Rejects empty input, whitespace, invalid domains,
 * non-HTTP(S) schemes, and loopback/private/local hosts.
 */
export function validateAndNormalizeRoastUrl(
  rawInput: string
): RoastUrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: "Enter a landing page URL, like yourapp.com.",
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      ok: false,
      message: "URLs cannot contain spaces. Try yourapp.com.",
    };
  }

  let candidate = trimmed;

  if (EXPLICIT_SCHEME_REGEX.test(candidate)) {
    if (!/^https?:\/\//i.test(candidate)) {
      return {
        ok: false,
        message: "Only http:// and https:// URLs are supported.",
      };
    }
    const afterScheme = candidate.replace(/^https?:\/\//i, "");
    if (!afterScheme || afterScheme.startsWith("/")) {
      return {
        ok: false,
        message: "Enter a full domain after https://, like yourapp.com.",
      };
    }
  } else if (NON_HTTP_SCHEME_REGEX.test(candidate)) {
    return {
      ok: false,
      message: "Only http:// and https:// URLs are supported.",
    };
  } else {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      message: "Enter a valid landing page URL, like yourapp.com.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      message: "Only http:// and https:// URLs are supported.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) {
    return {
      ok: false,
      message: "Enter a valid domain name, like yourapp.com.",
    };
  }

  // Block raw IPv6 literals client-side (matches public-SaaS expectation and
  // blocks loopback/link-local forms such as [::1] and [fe80::1]).
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    return {
      ok: false,
      message: "Enter a public domain name, like yourapp.com.",
    };
  }

  if (isBlockedHostname(hostname)) {
    return {
      ok: false,
      message: "Local or private network addresses cannot be roasted.",
    };
  }

  const ipv4Blocked = isBlockedIpv4(hostname);
  if (ipv4Blocked === true) {
    return {
      ok: false,
      message: "Local or private network addresses cannot be roasted.",
    };
  }

  if (ipv4Blocked === null) {
    if (
      !hostname.includes(".") ||
      hostname.startsWith(".") ||
      hostname.endsWith(".") ||
      hostname.includes("..")
    ) {
      return {
        ok: false,
        message: "Enter a full domain name, like yourapp.com.",
      };
    }

    const labels = hostname.split(".");
    if (labels.some((label) => !HOSTNAME_LABEL_REGEX.test(label))) {
      return {
        ok: false,
        message: "Enter a valid domain name, like yourapp.com.",
      };
    }

    const tld = labels[labels.length - 1] ?? "";
    if (!TLD_REGEX.test(tld)) {
      return {
        ok: false,
        message: "Enter a valid domain extension, like .com or .io.",
      };
    }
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
  const normalizedUrl = `${parsed.origin}${pathname}${parsed.search}`;

  return {
    ok: true,
    normalizedUrl,
    displayDomain: hostname,
  };
}
