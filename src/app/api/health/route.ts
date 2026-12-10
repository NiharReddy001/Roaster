import { sql } from "drizzle-orm";
import { db } from "@/db";
import { redis } from "@/lib/redis";

const HEALTH_CHECK_TIMEOUT_MS = 3_000;

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  serviceName: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${serviceName} health check timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function formatDiagnosticError(reason: unknown): string {
  const message =
    reason instanceof Error ? reason.message : "Unknown health check failure";
  return message.replace(/\/\/[^@\s]+@/g, "//***@");
}

export async function GET() {
  const timestamp = new Date().toISOString();

  const [postgresResult, redisResult] = await Promise.allSettled([
    withTimeout(
      Promise.resolve().then(() => db.execute(sql`SELECT 1`)),
      HEALTH_CHECK_TIMEOUT_MS,
      "PostgreSQL"
    ),
    withTimeout(
      Promise.resolve().then(() => redis.ping()),
      HEALTH_CHECK_TIMEOUT_MS,
      "Upstash Redis"
    ),
  ]);

  const postgresOk = postgresResult.status === "fulfilled";
  const redisOk = redisResult.status === "fulfilled";

  if (postgresOk && redisOk) {
    return Response.json(
      {
        status: "ok",
        postgres: "connected",
        redis: "connected",
        timestamp,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const errors: Record<string, string> = {};
  if (!postgresOk) {
    errors.postgres = formatDiagnosticError(postgresResult.reason);
  }
  if (!redisOk) {
    errors.redis = formatDiagnosticError(redisResult.reason);
  }

  return Response.json(
    {
      status: "error",
      postgres: postgresOk ? "connected" : "error",
      redis: redisOk ? "connected" : "error",
      errors,
      timestamp,
    },
    {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
