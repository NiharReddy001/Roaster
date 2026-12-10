import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { ScraperError } from "./types";

interface Ipv4Cidr {
  base: number;
  mask: number;
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    return null;
  }

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return null;
    }
    const octet = Number(part);
    if (octet < 0 || octet > 255) {
      return null;
    }
    result = ((result << 8) | octet) >>> 0;
  }

  return result;
}

function cidr(baseIp: string, prefixLen: number): Ipv4Cidr {
  const base = ipv4ToInt(baseIp);
  if (base === null) {
    throw new Error(`Invalid CIDR base IP: ${baseIp}`);
  }
  const mask = prefixLen === 0 ? 0 : (0xffffffff << (32 - prefixLen)) >>> 0;
  return { base: (base & mask) >>> 0, mask };
}

const BLOCKED_IPV4_CIDRS: Ipv4Cidr[] = [
  cidr("0.0.0.0", 8),       // Current network / unspecified
  cidr("10.0.0.0", 8),      // RFC 1918 private
  cidr("100.64.0.0", 10),   // RFC 6598 carrier-grade NAT
  cidr("127.0.0.0", 8),     // Loopback
  cidr("169.254.0.0", 16),  // Link-local / cloud metadata
  cidr("172.16.0.0", 12),   // RFC 1918 private
  cidr("192.168.0.0", 16),  // RFC 1918 private
  cidr("224.0.0.0", 4),     // Multicast
  cidr("240.0.0.0", 4),     // Reserved / broadcast
];

function isBlockedIpv4Int(ipInt: number): boolean {
  return BLOCKED_IPV4_CIDRS.some(({ base, mask }) => ((ipInt & mask) >>> 0) === base);
}

function parseIpv6Hextets(rawIp: string): number[] | null {
  const ip = rawIp.split("%")[0]?.toLowerCase() ?? "";
  if (!ip) {
    return null;
  }

  const doubleColonParts = ip.split("::");
  if (doubleColonParts.length > 2) {
    return null;
  }

  const parseSegmentGroup = (group: string): number[] | null => {
    if (!group) {
      return [];
    }
    const tokens = group.split(":");
    const hextets: number[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.includes(".")) {
        if (i !== tokens.length - 1) {
          return null;
        }
        const ipv4Int = ipv4ToInt(token);
        if (ipv4Int === null) {
          return null;
        }
        hextets.push((ipv4Int >>> 16) & 0xffff, ipv4Int & 0xffff);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) {
          return null;
        }
        hextets.push(Number.parseInt(token, 16));
      }
    }

    return hextets;
  };

  if (doubleColonParts.length === 1) {
    const hextets = parseSegmentGroup(doubleColonParts[0]);
    return hextets && hextets.length === 8 ? hextets : null;
  }

  const left = parseSegmentGroup(doubleColonParts[0]);
  const right = parseSegmentGroup(doubleColonParts[1]);
  if (!left || !right) {
    return null;
  }

  const missingCount = 8 - (left.length + right.length);
  if (missingCount < 1) {
    return null;
  }

  return [...left, ...Array<number>(missingCount).fill(0), ...right];
}

function isBlockedIpv6(ip: string): boolean {
  const hextets = parseIpv6Hextets(ip);
  if (!hextets) {
    return true;
  }

  const isUnspecified = hextets.every((h) => h === 0);
  const isLoopback =
    hextets.slice(0, 7).every((h) => h === 0) && hextets[7] === 1;
  if (isUnspecified || isLoopback) {
    return true;
  }

  // fc00::/7 (Unique Local Address)
  if ((hextets[0] & 0xfe00) === 0xfc00) {
    return true;
  }

  // fe80::/10 (Link-Local)
  if ((hextets[0] & 0xffc0) === 0xfe80) {
    return true;
  }

  // ff00::/8 (Multicast)
  if ((hextets[0] & 0xff00) === 0xff00) {
    return true;
  }

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  const isIpv4Mapped =
    hextets.slice(0, 5).every((h) => h === 0) && hextets[5] === 0xffff;
  if (isIpv4Mapped) {
    const mappedIpv4Int = ((hextets[6] << 16) | hextets[7]) >>> 0;
    return isBlockedIpv4Int(mappedIpv4Int);
  }

  // ::/96 (deprecated IPv4-compatible IPv6)
  const isIpv4Compatible = hextets.slice(0, 6).every((h) => h === 0);
  if (isIpv4Compatible) {
    const embeddedIpv4Int = ((hextets[6] << 16) | hextets[7]) >>> 0;
    return isBlockedIpv4Int(embeddedIpv4Int);
  }

  return false;
}

function isBlockedIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const ipInt = ipv4ToInt(ip);
    return ipInt === null || isBlockedIpv4Int(ipInt);
  }
  if (version === 6) {
    return isBlockedIpv6(ip);
  }
  return true;
}

function isBlockedHostname(hostname: string): boolean {
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    return true;
  }

  // Single-label hostnames without a dot cannot be public FQDNs.
  return !hostname.includes(".");
}

/**
 * Validates that a normalized URL targets a public HTTP(S) host and does not
 * resolve to private, loopback, link-local, or reserved IP ranges.
 */
export async function assertSafePublicUrl(normalizedUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    throw new ScraperError("INVALID_DOMAIN", `Invalid URL: "${normalizedUrl}"`);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ScraperError(
      "INVALID_DOMAIN",
      `Unsupported URL protocol "${parsed.protocol}". Only http and https are allowed.`
    );
  }

  const rawHostname = parsed.hostname.toLowerCase();
  const bareHost =
    rawHostname.startsWith("[") && rawHostname.endsWith("]")
      ? rawHostname.slice(1, -1)
      : rawHostname;

  if (!bareHost) {
    throw new ScraperError("INVALID_DOMAIN", "URL must specify a valid domain.");
  }

  if (isIP(bareHost) !== 0) {
    if (isBlockedIp(bareHost)) {
      throw new ScraperError(
        "SSRF_BLOCKED",
        `Target IP "${bareHost}" is in a private or reserved network range.`
      );
    }
    return parsed;
  }

  if (isBlockedHostname(bareHost)) {
    throw new ScraperError(
      "SSRF_BLOCKED",
      `Target hostname "${bareHost}" is not a public domain.`
    );
  }

  let addresses: { address: string }[];
  try {
    addresses = await lookup(bareHost, { all: true });
  } catch {
    throw new ScraperError(
      "INVALID_DOMAIN",
      `Domain "${bareHost}" could not be resolved.`
    );
  }

  if (addresses.length === 0) {
    throw new ScraperError(
      "INVALID_DOMAIN",
      `Domain "${bareHost}" returned no DNS records.`
    );
  }

  for (const record of addresses) {
    if (isBlockedIp(record.address)) {
      throw new ScraperError(
        "SSRF_BLOCKED",
        `Domain "${bareHost}" resolves to a blocked private or reserved IP address.`
      );
    }
  }

  return parsed;
}
