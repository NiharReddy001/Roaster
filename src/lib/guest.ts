import crypto from "node:crypto";

/**
 * Normalizes a raw IP address string so IPv4-mapped IPv6 and loopback
 * variants collapse to one canonical IP key before hashing.
 */
export function normalizeClientIp(rawIp: string | null | undefined): string {
  if (!rawIp) {
    return "127.0.0.1";
  }

  let candidate = rawIp.split(",")[0]?.trim() ?? "";
  if (!candidate) {
    return "127.0.0.1";
  }

  // Strip IPv6 zone identifier if present (e.g. fe80::1%eth0)
  const zoneIdx = candidate.indexOf("%");
  if (zoneIdx !== -1) {
    candidate = candidate.slice(0, zoneIdx);
  }

  candidate = candidate.toLowerCase();

  // Strip IPv4-mapped IPv6 prefix ::ffff:
  if (candidate.startsWith("::ffff:")) {
    candidate = candidate.slice(7);
  }

  if (
    candidate === "::1" ||
    candidate === "0:0:0:0:0:0:0:1" ||
    candidate === "127.0.0.1" ||
    candidate === "localhost"
  ) {
    return "127.0.0.1";
  }

  return candidate;
}

/**
 * Extracts and normalizes the caller's IP from request headers.
 */
export function extractClientIp(headersLike: Headers): string {
  const forwardedFor = headersLike.get("x-forwarded-for");
  if (forwardedFor) {
    return normalizeClientIp(forwardedFor);
  }
  const realIp = headersLike.get("x-real-ip");
  if (realIp) {
    return normalizeClientIp(realIp);
  }
  const cfConnectingIp = headersLike.get("cf-connecting-ip");
  if (cfConnectingIp) {
    return normalizeClientIp(cfConnectingIp);
  }
  return "127.0.0.1";
}

/**
 * Computes a deterministic SHA-256 fingerprint strictly from the normalized IP.
 * Cookies are never part of the quota key so Incognito / clearing cookies cannot reset it.
 */
export function hashClientIp(normalizedIp: string): string {
  return crypto.createHash("sha256").update(normalizedIp).digest("hex");
}

export function resolveGuestIpFingerprint(requestOrHeaders: Request | Headers): {
  normalizedIp: string;
  fingerprintHash: string;
} {
  const headersLike =
    requestOrHeaders instanceof Headers
      ? requestOrHeaders
      : requestOrHeaders.headers;
  const normalizedIp = extractClientIp(headersLike);
  return {
    normalizedIp,
    fingerprintHash: hashClientIp(normalizedIp),
  };
}
