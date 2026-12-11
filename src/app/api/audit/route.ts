import { google } from "@ai-sdk/google";
import { Output, streamText } from "ai";
import { and, desc, eq, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { getDoneness } from "@/components/ui/doneness";
import { db } from "@/db";
import { audits, guestUsage, users } from "@/db/schema";
import { buildAuditUserPrompt, CRO_SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { auditResultSchema } from "@/lib/ai/schema";
import { env } from "@/lib/env";
import { resolveGuestIpFingerprint } from "@/lib/guest";
import {
  clearGuestIpUsed,
  getCachedAudit,
  getGuestAuditRatelimit,
  getGuestIpUsed,
  getUserAuditRatelimit,
  setCachedAudit,
  setGuestIpUsed,
} from "@/lib/redis";
import {
  scrapeLandingPage,
  ScraperError,
  type ScrapedPage,
  type ScraperErrorCode,
} from "@/lib/scraper";
import { generateAuditSlug } from "@/lib/slug";
import { hashUrl, normalizeUrl } from "@/lib/url";

export const maxDuration = 60;

const auditRequestSchema = z.object({
  url: z.string().trim().min(1, "URL is required."),
  mode: z.enum(["demo", "dashboard"]).optional(),
  forceRefresh: z.boolean().optional().default(false),
});

const HIGH_DEMAND_ERROR_MESSAGE =
  "AI provider is temporarily busy (503). No roast credit was charged — click Roast to try again.";

function stripBracketPlaceholders(text: string): string {
  return text
    .replace(/\[[^\]\n]{1,60}\]/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

const GEMINI_MODEL_CHAIN = Array.from(
  new Set([
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
  ])
);

function isRetryableAiError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const errObj = error as {
      statusCode?: unknown;
      isRetryable?: unknown;
      name?: unknown;
      message?: unknown;
    };
    if (errObj.statusCode === 503 || errObj.statusCode === 429) {
      return true;
    }
    if (errObj.isRetryable === true) {
      return true;
    }
    if (errObj.name === "AI_StreamProviderError") {
      return true;
    }
    if (
      typeof errObj.message === "string" &&
      /\b(503|429)\b|high demand|overloaded|unavailable|rate limit/i.test(
        errObj.message
      )
    ) {
      return true;
    }
  }
  if (
    error instanceof Error &&
    /\b(503|429)\b|high demand|overloaded|unavailable|rate limit/i.test(
      error.message
    )
  ) {
    return true;
  }
  return false;
}

function formatAiErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "AI audit stream failed unexpectedly.";
}

function mapScraperErrorStatus(code: ScraperErrorCode): number {
  switch (code) {
    case "INVALID_DOMAIN":
    case "SSRF_BLOCKED":
      return 400;
    case "BLOCKED_BY_WAF":
      return 422;
    case "TIMEOUT":
      return 504;
    case "SCRAPE_FAILED":
      return 502;
  }
}

/**
 * Ensures a Redis-cached non-preset audit appears in the signed-in user's
 * dashboard history using their already-reserved quota slot.
 */
async function ensureCachedAuditForUser(
  cachedSlug: string,
  urlHash: string,
  normalizedUrl: string,
  userId: string
): Promise<string> {
  try {
    const [existingForUser] = await db
      .select({ slug: audits.slug })
      .from(audits)
      .where(
        and(
          eq(audits.userId, userId),
          eq(audits.urlHash, urlHash),
          eq(audits.status, "completed")
        )
      )
      .orderBy(desc(audits.createdAt))
      .limit(1);

    if (existingForUser) {
      return existingForUser.slug;
    }

    const [cachedRow] = await db
      .select({
        id: audits.id,
        slug: audits.slug,
        userId: audits.userId,
        isPreset: audits.isPreset,
        targetUrl: audits.targetUrl,
        normalizedUrl: audits.normalizedUrl,
        urlHash: audits.urlHash,
        overallScore: audits.overallScore,
        verdict: audits.verdict,
        scrapedData: audits.scrapedData,
        auditResult: audits.auditResult,
      })
      .from(audits)
      .where(and(eq(audits.slug, cachedSlug), eq(audits.status, "completed")))
      .limit(1);

    if (!cachedRow) {
      return cachedSlug;
    }

    if (cachedRow.userId === userId) {
      return cachedRow.slug;
    }

    if (cachedRow.userId === null && !cachedRow.isPreset) {
      const [claimed] = await db
        .update(audits)
        .set({ userId })
        .where(and(eq(audits.id, cachedRow.id), isNull(audits.userId)))
        .returning({ slug: audits.slug });

      if (claimed) {
        return claimed.slug;
      }
    }

    const clonedSlug = generateAuditSlug(normalizedUrl);
    await db.insert(audits).values({
      slug: clonedSlug,
      userId,
      targetUrl: cachedRow.targetUrl,
      normalizedUrl: cachedRow.normalizedUrl,
      urlHash: cachedRow.urlHash,
      status: "completed",
      overallScore: cachedRow.overallScore,
      verdict: cachedRow.verdict,
      scrapedData: cachedRow.scrapedData,
      auditResult: cachedRow.auditResult,
      isPreset: false,
    });

    return clonedSlug;
  } catch (err) {
    console.error("Failed to link cached audit to user:", err);
    return cachedSlug;
  }
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { error: "INVALID_URL", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsedBody = auditRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return Response.json(
      {
        error: "INVALID_URL",
        message:
          parsedBody.error.issues[0]?.message ?? "Invalid request payload.",
      },
      { status: 400 }
    );
  }

  const { url: rawUrl, mode, forceRefresh } = parsedBody.data;

  // Authentication & mode gate
  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (!userId && mode !== "demo") {
    return Response.json(
      {
        code: "UNAUTHORIZED",
        error: "UNAUTHORIZED",
        message: "Log in or use Demo Mode (/demo) to roast a landing page.",
      },
      { status: 401 }
    );
  }

  if (userId) {
    const [userRow] = await db
      .select({
        id: users.id,
        emailVerified: users.emailVerified,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userRow) {
      return Response.json(
        {
          code: "UNAUTHORIZED",
          error: "UNAUTHORIZED",
          message: "Your session is no longer valid. Please log in again.",
        },
        { status: 401 }
      );
    }

    if (!userRow.emailVerified) {
      return Response.json(
        {
          code: "EMAIL_NOT_VERIFIED",
          error: "EMAIL_NOT_VERIFIED",
          message: "Verify your email to unlock 5 Starter roasts.",
        },
        { status: 403 }
      );
    }
  }

  let normalizedUrl: string;
  try {
    normalizedUrl = normalizeUrl(rawUrl);
  } catch (err) {
    return Response.json(
      {
        error: "INVALID_URL",
        message: err instanceof Error ? err.message : "Invalid URL.",
      },
      { status: 400 }
    );
  }

  const urlHash = hashUrl(normalizedUrl);

  // Only the 3 static preset sample pages are free read-only views
  const [preset] = await db
    .select({ slug: audits.slug })
    .from(audits)
    .where(
      and(
        eq(audits.normalizedUrl, normalizedUrl),
        eq(audits.isPreset, true),
        eq(audits.status, "completed")
      )
    )
    .limit(1);

  if (preset) {
    return Response.json({ cached: true, slug: preset.slug }, { status: 200 });
  }

  // Burst rate-limit gate (separate keys for signed-in users vs guest IPs)
  const { normalizedIp, fingerprintHash } = resolveGuestIpFingerprint(request);
  const { success: withinLimit } = userId
    ? await getUserAuditRatelimit().limit(`user:${userId}`)
    : await getGuestAuditRatelimit().limit(`guest:${normalizedIp}`);
  if (!withinLimit) {
    return Response.json(
      {
        error: "Too many requests — wait a few seconds and retry.",
        message: "Too many requests — wait a few seconds and retry.",
      },
      { status: 429 }
    );
  }

  // Atomic quota reservation BEFORE Redis cache check & BEFORE Firecrawl/Gemini
  let quotaReleased = false;
  let reportCompleted = false;

  async function releaseReservedQuota(): Promise<void> {
    if (quotaReleased || reportCompleted) {
      return;
    }
    quotaReleased = true;
    try {
      if (userId) {
        await db
          .update(users)
          .set({ auditsUsed: sql`GREATEST(${users.auditsUsed} - 1, 0)` })
          .where(eq(users.id, userId));
      } else {
        await db
          .update(guestUsage)
          .set({
            auditsCount: sql`GREATEST(${guestUsage.auditsCount} - 1, 0)`,
          })
          .where(eq(guestUsage.fingerprintHash, fingerprintHash));
        await clearGuestIpUsed(fingerprintHash);
      }
    } catch (rollbackErr) {
      console.error("[audit] Failed to release reserved quota:", rollbackErr);
    }
  }

  if (userId) {
    const [reservedUser] = await db
      .update(users)
      .set({ auditsUsed: sql`${users.auditsUsed} + 1` })
      .where(
        and(
          eq(users.id, userId),
          isNotNull(users.emailVerified),
          lt(users.auditsUsed, users.maxAudits)
        )
      )
      .returning({ auditsUsed: users.auditsUsed });

    if (!reservedUser) {
      return Response.json(
        {
          code: "STARTER_QUOTA_EXCEEDED",
          error: "STARTER_QUOTA_EXCEEDED",
          message: "You've used all 5 Starter roasts.",
        },
        { status: 402 }
      );
    }
  } else {
    const redisLocked = await getGuestIpUsed(fingerprintHash);
    if (redisLocked) {
      return Response.json(
        {
          code: "GUEST_QUOTA_EXCEEDED",
          error: "GUEST_QUOTA_EXCEEDED",
          message:
            "You've used your 1 free guest roast. Sign up & verify your account for 5 roasts.",
        },
        { status: 402 }
      );
    }

    const [reservedGuest] = await db
      .insert(guestUsage)
      .values({
        fingerprintHash,
        auditsCount: 1,
        lastUsedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: guestUsage.fingerprintHash,
        set: {
          auditsCount: sql`${guestUsage.auditsCount} + 1`,
          lastUsedAt: new Date(),
        },
        setWhere: lt(guestUsage.auditsCount, 1),
      })
      .returning({ auditsCount: guestUsage.auditsCount });

    if (!reservedGuest) {
      await setGuestIpUsed(fingerprintHash);
      return Response.json(
        {
          code: "GUEST_QUOTA_EXCEEDED",
          error: "GUEST_QUOTA_EXCEEDED",
          message:
            "You've used your 1 free guest roast. Sign up & verify your account for 5 roasts.",
        },
        { status: 402 }
      );
    }

    await setGuestIpUsed(fingerprintHash);
  }

  // Non-preset Redis cache check runs AFTER quota reservation
  if (!forceRefresh) {
    const cached = await getCachedAudit(urlHash);
    if (cached) {
      reportCompleted = true;
      if (userId) {
        const linkedSlug = await ensureCachedAuditForUser(
          cached.slug,
          urlHash,
          normalizedUrl,
          userId
        );
        return Response.json(
          { cached: true, slug: linkedSlug },
          { status: 200 }
        );
      }
      return Response.json({ cached: true, slug: cached.slug }, { status: 200 });
    }
  }

  // Page extraction with SSRF guard
  let scraped: ScrapedPage;
  try {
    scraped = await scrapeLandingPage(normalizedUrl);
  } catch (err) {
    await releaseReservedQuota();
    if (err instanceof ScraperError) {
      return Response.json(
        { error: err.code, message: err.message },
        { status: mapScraperErrorStatus(err.code) }
      );
    }
    return Response.json(
      {
        error: "SCRAPE_FAILED",
        message:
          err instanceof Error
            ? err.message
            : "Unexpected error while scraping landing page.",
      },
      { status: 502 }
    );
  }

  // Validate AI credentials before opening the stream
  try {
    void env.GOOGLE_GENERATIVE_AI_API_KEY;
  } catch (err) {
    await releaseReservedQuota();
    return Response.json(
      {
        error: "INTERNAL_ERROR",
        message:
          err instanceof Error ? err.message : "AI configuration is missing.",
      },
      { status: 500 }
    );
  }

  const slug = generateAuditSlug(normalizedUrl);

  async function openModelStream(modelId: string) {
    const result = streamText({
      model: google(modelId),
      output: Output.object({ schema: auditResultSchema }),
      system: CRO_SYSTEM_PROMPT,
      prompt: buildAuditUserPrompt(scraped),
      onFinish: async ({ output }) => {
        if (!output) {
          await releaseReservedQuota();
          return;
        }

        try {
          const verdictLabel = getDoneness(output.overallScore).label;
          const sanitizedOutput = {
            ...output,
            verdict: stripBracketPlaceholders(output.verdict),
            rewrites: output.rewrites.map((rw) => ({
              ...rw,
              headline: stripBracketPlaceholders(rw.headline),
              subheadline: stripBracketPlaceholders(rw.subheadline),
              primaryCta: stripBracketPlaceholders(rw.primaryCta),
              secondaryCta: rw.secondaryCta
                ? stripBracketPlaceholders(rw.secondaryCta)
                : null,
              whyItConvertsBetter: stripBracketPlaceholders(
                rw.whyItConvertsBetter
              ),
            })),
          };

          await db.insert(audits).values({
            slug,
            userId,
            targetUrl: rawUrl,
            normalizedUrl,
            urlHash,
            status: "completed",
            overallScore: sanitizedOutput.overallScore,
            verdict: verdictLabel,
            scrapedData: scraped,
            auditResult: sanitizedOutput,
            isPreset: false,
          });

          reportCompleted = true;

          await setCachedAudit(urlHash, {
            slug,
            createdAt: new Date().toISOString(),
          });
        } catch (err) {
          console.error("[audit] Failed to persist completed audit:", err);
          await releaseReservedQuota();
        }
      },
    });

    const iter = result.fullStream[Symbol.asyncIterator]();
    let firstDelta: string | null = null;

    try {
      while (true) {
        const next = await iter.next();
        if (next.done) {
          break;
        }
        const part = next.value;
        if (part.type === "text-delta") {
          firstDelta = part.text;
          break;
        }
        if (part.type === "error") {
          await iter.return?.();
          throw part.error;
        }
      }
    } catch (err) {
      await iter.return?.();
      throw err;
    }

    if (firstDelta === null) {
      throw new Error("AI model returned an empty audit stream.");
    }

    return { iterator: iter, bufferedFirstText: firstDelta };
  }

  let activeStream: Awaited<ReturnType<typeof openModelStream>> | null = null;
  let lastError: unknown = null;

  for (let i = 0; i < GEMINI_MODEL_CHAIN.length; i++) {
    const modelId = GEMINI_MODEL_CHAIN[i]!;
    const maxAttempts = i === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        activeStream = await openModelStream(modelId);
        break;
      } catch (err) {
        lastError = err;
        const retryable = isRetryableAiError(err);
        console.error(
          `[audit] Model ${modelId} attempt ${attempt}/${maxAttempts} failed:`,
          err
        );
        if (retryable && attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          continue;
        }
        if (!retryable) {
          break;
        }
      }
    }

    if (activeStream || (lastError && !isRetryableAiError(lastError))) {
      break;
    }
  }

  if (!activeStream) {
    await releaseReservedQuota();
    const retryable = isRetryableAiError(lastError);
    return Response.json(
      {
        error: "STREAM_FAILED",
        message: retryable
          ? HIGH_DEMAND_ERROR_MESSAGE
          : formatAiErrorMessage(lastError),
      },
      { status: retryable ? 503 : 502 }
    );
  }

  const { iterator, bufferedFirstText } = activeStream;

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(streamController) {
      try {
        streamController.enqueue(encoder.encode(bufferedFirstText));
        while (true) {
          const next = await iterator.next();
          if (next.done) {
            break;
          }
          const part = next.value;
          if (part.type === "text-delta") {
            streamController.enqueue(encoder.encode(part.text));
          } else if (part.type === "error") {
            await releaseReservedQuota();
            const errPayload = JSON.stringify({
              error: "STREAM_FAILED",
              message: isRetryableAiError(part.error)
                ? HIGH_DEMAND_ERROR_MESSAGE
                : formatAiErrorMessage(part.error),
            });
            streamController.enqueue(
              encoder.encode(`\n__STREAM_ERROR__:${errPayload}\n`)
            );
            break;
          }
        }
        streamController.close();
      } catch (err) {
        await releaseReservedQuota();
        const errPayload = JSON.stringify({
          error: "STREAM_FAILED",
          message: isRetryableAiError(err)
            ? HIGH_DEMAND_ERROR_MESSAGE
            : formatAiErrorMessage(err),
        });
        streamController.enqueue(
          encoder.encode(`\n__STREAM_ERROR__:${errPayload}\n`)
        );
        streamController.close();
      }
    },
    async cancel() {
      await iterator.return?.();
      await releaseReservedQuota();
    },
  });

  const responseHeaders = new Headers({
    "Content-Type": "text/plain; charset=utf-8",
    "X-Audit-Slug": slug,
    "Cache-Control": "no-store",
  });

  return new Response(stream, {
    status: 200,
    headers: responseHeaders,
  });
}
