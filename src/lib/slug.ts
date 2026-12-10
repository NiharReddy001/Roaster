import { randomBytes } from "node:crypto";

const SLUG_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const SUFFIX_LENGTH = 5;
const MAX_PREFIX_LENGTH = 58;

function generateRandomSuffix(length: number): string {
  const chars: string[] = [];
  // 252 is the largest multiple of 36 strictly less than 256 for unbiased sampling.
  const maxValidByte = 252;

  while (chars.length < length) {
    const bytes = randomBytes(length * 2);
    for (const byte of bytes) {
      if (byte < maxValidByte) {
        chars.push(SLUG_ALPHABET[byte % SLUG_ALPHABET.length]);
        if (chars.length === length) {
          break;
        }
      }
    }
  }

  return chars.join("");
}

/**
 * Generates a URL-safe audit slug consisting of a kebab-case hostname prefix
 * and a 5-character random lowercase alphanumeric suffix (e.g. `linear-app-x7k2m`).
 */
export function generateAuditSlug(normalizedUrl: string): string {
  const { hostname } = new URL(normalizedUrl);
  const rawPrefix = hostname
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const prefix = (rawPrefix || "site")
    .slice(0, MAX_PREFIX_LENGTH)
    .replace(/-+$/g, "");

  return `${prefix}-${generateRandomSuffix(SUFFIX_LENGTH)}`;
}
