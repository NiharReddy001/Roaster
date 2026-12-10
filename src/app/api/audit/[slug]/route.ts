import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { audits } from "@/db/schema";

const slugParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9-]+$/);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const parsedSlug = slugParamSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return Response.json(
      { error: "NOT_FOUND", message: "Audit report not found." },
      { status: 404 }
    );
  }

  const [audit] = await db
    .select({
      slug: audits.slug,
      targetUrl: audits.targetUrl,
      normalizedUrl: audits.normalizedUrl,
      overallScore: audits.overallScore,
      scrapedData: audits.scrapedData,
      auditResult: audits.auditResult,
      isPreset: audits.isPreset,
      createdAt: audits.createdAt,
    })
    .from(audits)
    .where(and(eq(audits.slug, parsedSlug.data), eq(audits.status, "completed")))
    .limit(1);

  if (!audit) {
    return Response.json(
      { error: "NOT_FOUND", message: "Audit report not found." },
      { status: 404 }
    );
  }

  return Response.json(audit, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
