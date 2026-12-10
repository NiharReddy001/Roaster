import { google } from "@ai-sdk/google";
import { Output, streamText } from "ai";
import { and, desc, eq, isNull, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { getDoneness } from "@/components/ui/doneness";
import { db } from "@/db";
import { audits, guestUsage, users } from "@/db/schema";
import { buildAuditUserPrompt, CRO_SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { auditResultSchema } from "@/lib/ai/schema";
import { env } from "@/lib/env";
import {
  buildGuestSetCookieHeader,
  resolveGuestFingerprint,
} from "@/lib/guest";
import { auditRatelimit, getCachedAudit, setCachedAudit } from "@/lib/redis";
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
  forceRefresh: z.boolean().optional().default(false),
});

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "127.0.0.1";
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
 * Ensure a Redis-cached non-preset audit is recorded on the signed-in user's
 * dashboard history without charging their Starter audit quota.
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

    const [userExists] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userExists) {
      return cachedSlug;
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

  const { url: rawUrl, forceRefresh } = parsedBody.data;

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

  // Preset & Cache Checks run before rate limiting so cached/preset hits never consume quota.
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

  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (!forceRefresh) {
    const cached = await getCachedAudit(urlHash);
    if (cached) {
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

  // Rate-limit gate
  const clientIp = getClientIp(request);
  const { success: withinLimit } = await auditRatelimit.limit(clientIp);
  if (!withinLimit) {
    return Response.json(
      {
        error: "RATE_LIMITED",
        message: "Hourly audit limit reached. Try a preset or check back shortly.",
      },
      { status: 429 }
    );
  }

  // Quota gate: Logged-in Starter (5) vs Guest (1)
  const guest = userId ? null : resolveGuestFingerprint(request, clientIp);

  if (userId) {
    const [userRow] = await db
      .select({
        auditsUsed: users.auditsUsed,
        maxAudits: users.maxAudits,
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

    if (userRow.auditsUsed >= userRow.maxAudits) {
      return Response.json(
        {
          code: "STARTER_QUOTA_EXCEEDED",
          error: "STARTER_QUOTA_EXCEEDED",
          message: "You've used all 5 Starter roasts.",
        },
        { status: 402 }
      );
    }
  } else if (guest) {
    const [guestRow] = await db
      .select({ auditsCount: guestUsage.auditsCount })
      .from(guestUsage)
      .where(eq(guestUsage.fingerprintHash, guest.fingerprintHash))
      .limit(1);

    if (guestRow && guestRow.auditsCount >= 1) {
      return Response.json(
        {
          code: "GUEST_QUOTA_EXCEEDED",
          error: "GUEST_QUOTA_EXCEEDED",
          message:
            "You've used your 1 free guest roast. Create a free Starter account for 5 more.",
        },
        { status: 402 }
      );
    }
  }

  // Page extraction with SSRF guard
  let scraped: ScrapedPage;
  try {
    scraped = await scrapeLandingPage(normalizedUrl);
  } catch (err) {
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
  void env.GOOGLE_GENERATIVE_AI_API_KEY;

  const slug = generateAuditSlug(normalizedUrl);

  const result = streamText({
    model: google("gemini-3.5-flash-lite"),
    output: Output.object({ schema: auditResultSchema }),
    system: CRO_SYSTEM_PROMPT,
    prompt: buildAuditUserPrompt(scraped),
    onFinish: async ({ output }) => {
      if (!output) {
        return;
      }

      try {
        const verdictLabel = getDoneness(output.overallScore).label;

        await db.insert(audits).values({
          slug,
          userId,
          targetUrl: rawUrl,
          normalizedUrl,
          urlHash,
          status: "completed",
          overallScore: output.overallScore,
          verdict: verdictLabel,
          scrapedData: scraped,
          auditResult: output,
          isPreset: false,
        });

        if (userId) {
          await db
            .update(users)
            .set({ auditsUsed: sql`${users.auditsUsed} + 1` })
            .where(and(eq(users.id, userId), lt(users.auditsUsed, users.maxAudits)));
        } else if (guest) {
          await db
            .insert(guestUsage)
            .values({
              fingerprintHash: guest.fingerprintHash,
              auditsCount: 1,
              lastUsedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: guestUsage.fingerprintHash,
              set: {
                auditsCount: sql`${guestUsage.auditsCount} + 1`,
                lastUsedAt: new Date(),
              },
            });
        }

        await setCachedAudit(urlHash, {
          slug,
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error("[audit] Failed to persist completed audit:", err);
      }
    },
  });

  const iterator = result.fullStream[Symbol.asyncIterator]();
  let bufferedFirstText: string | null = null;

  try {
    while (true) {
      const next = await iterator.next();
      if (next.done) {
        break;
      }
      const part = next.value;
      if (part.type === "text-delta") {
        bufferedFirstText = part.text;
        break;
      }
      if (part.type === "error") {
        await iterator.return?.();
        return Response.json(
          { error: "STREAM_FAILED", message: formatAiErrorMessage(part.error) },
          { status: 502 }
        );
      }
    }
  } catch (err) {
    await iterator.return?.();
    return Response.json(
      { error: "STREAM_FAILED", message: formatAiErrorMessage(err) },
      { status: 502 }
    );
  }

  if (bufferedFirstText === null) {
    return Response.json(
      {
        error: "STREAM_FAILED",
        message: "AI model returned an empty audit stream.",
      },
      { status: 502 }
    );
  }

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
            const errPayload = JSON.stringify({
              error: "STREAM_FAILED",
              message: formatAiErrorMessage(part.error),
            });
            streamController.enqueue(
              encoder.encode(`\n__STREAM_ERROR__:${errPayload}\n`)
            );
            break;
          }
        }
        streamController.close();
      } catch (err) {
        const errPayload = JSON.stringify({
          error: "STREAM_FAILED",
          message: formatAiErrorMessage(err),
        });
        streamController.enqueue(
          encoder.encode(`\n__STREAM_ERROR__:${errPayload}\n`)
        );
        streamController.close();
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });

  const responseHeaders = new Headers({
    "Content-Type": "text/plain; charset=utf-8",
    "X-Audit-Slug": slug,
    "Cache-Control": "no-store",
  });

  if (guest) {
    responseHeaders.set(
      "Set-Cookie",
      buildGuestSetCookieHeader(guest.signedToken)
    );
  }

  return new Response(stream, {
    status: 200,
    headers: responseHeaders,
  });
}
