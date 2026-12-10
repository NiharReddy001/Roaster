import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "@/lib/env";

const AUDIT_CACHE_TTL_SECONDS = 86_400;

export interface CachedAudit {
  slug: string;
  createdAt: string;
}

const globalForRedis = globalThis as unknown as {
  upstashRedis?: Redis;
  auditRatelimit?: Ratelimit;
};

/**
 * Returns the lazily initialized Upstash Redis client.
 */
export function getRedis(): Redis {
  if (!globalForRedis.upstashRedis) {
    globalForRedis.upstashRedis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return globalForRedis.upstashRedis;
}

export const redis: Redis = new Proxy({} as Redis, {
  get(_target, prop) {
    const instance = getRedis();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

/**
 * Returns the sliding-window rate limiter (5 requests per hour) for audit creation.
 */
export function getAuditRatelimit(): Ratelimit {
  if (!globalForRedis.auditRatelimit) {
    globalForRedis.auditRatelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "rl:audit",
    });
  }
  return globalForRedis.auditRatelimit;
}

export const auditRatelimit: Ratelimit = new Proxy({} as Ratelimit, {
  get(_target, prop) {
    const instance = getAuditRatelimit();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

function getAuditCacheKey(urlHash: string): string {
  return `cache:url:${urlHash}`;
}

export async function getCachedAudit(
  urlHash: string
): Promise<CachedAudit | null> {
  const cached = await getRedis().get<CachedAudit>(getAuditCacheKey(urlHash));
  if (
    cached &&
    typeof cached === "object" &&
    typeof cached.slug === "string" &&
    typeof cached.createdAt === "string"
  ) {
    return cached;
  }
  return null;
}

export async function setCachedAudit(
  urlHash: string,
  data: CachedAudit
): Promise<void> {
  await getRedis().set(getAuditCacheKey(urlHash), data, {
    ex: AUDIT_CACHE_TTL_SECONDS,
  });
}
