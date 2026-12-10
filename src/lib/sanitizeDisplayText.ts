const STRAY_EDGE_BULLETS_RE = /^[\s•·∙‣|]+|[\s•·∙‣|]+$/g;
const CONCATENATED_DECIMALS_RE = /(?<!\d\.)(?:\d+\.\d+%?){2,}/g;
const LONG_RAW_FLOAT_RE = /(?<!\d\.)(\d+\.\d{2})\d{2,}(?!\.\d)/g;
const WORD_COLON_NUMBER_RE = /\b([A-Za-z]+):(\d)/g;
const MERGED_CTA_BOUNDARY_RE =
  /([a-z]{3,})((?:Book|Start|Get|Try|Sign|Schedule|Learn|Request|View|Watch|Contact|Read|Explore|Create|Claim|Join)\s+[A-Za-z])/g;

/**
 * Removes leading/trailing stray bullet characters and separators.
 */
export function stripStrayBullets(text: string): string {
  return text.replace(STRAY_EDGE_BULLETS_RE, "").trim();
}

/**
 * Collapses garbled DOM counter animation artifacts such as concatenated
 * floating-point runs ("Stripe:1.7638034351.76%" -> "Stripe: 1.76%").
 */
export function sanitizeGarbledNumbers(text: string): string {
  let result = text.replace(CONCATENATED_DECIMALS_RE, (match) => {
    const tokens = match.match(/\d+\.\d+%?/g);
    if (!tokens || tokens.length === 0) {
      return match;
    }
    const lastToken = tokens[tokens.length - 1] ?? match;
    return lastToken.replace(LONG_RAW_FLOAT_RE, "$1");
  });

  result = result.replace(LONG_RAW_FLOAT_RE, "$1");
  result = result.replace(WORD_COLON_NUMBER_RE, "$1: $2");
  return result;
}

/**
 * Pure display-time sanitizer for scraped quotes, titles, and descriptions.
 */
export function sanitizeDisplayText(text: string): string {
  const withoutBullets = stripStrayBullets(text);
  const withoutGarbledNumbers = sanitizeGarbledNumbers(withoutBullets);
  return withoutGarbledNumbers.replace(/\s{2,}/g, " ").trim();
}

/**
 * Cleans stray bullets, garbled numbers, and splits merged CTA/nav strings
 * into discrete readable labels.
 */
export function sanitizeCtaList(items: readonly string[]): string[] {
  const out: string[] = [];

  for (const rawItem of items) {
    const cleaned = sanitizeDisplayText(rawItem);
    if (!cleaned) {
      continue;
    }

    // Split explicit inline bullet/pipe separators first
    const explicitParts = cleaned.split(/\s*[•·∙‣|]+\s*/);
    for (const part of explicitParts) {
      const trimmedPart = stripStrayBullets(part);
      if (!trimmedPart) {
        continue;
      }

      // Split concatenated button phrases (e.g. "Get startedBook a demo")
      const splitMerged = trimmedPart
        .replace(MERGED_CTA_BOUNDARY_RE, "$1\n$2")
        .split("\n");

      for (const label of splitMerged) {
        const finalLabel = stripStrayBullets(label);
        if (finalLabel) {
          out.push(finalLabel);
        }
      }
    }
  }

  return out;
}
