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
  userAuditRatelimit?: Ratelimit;
  guestAuditRatelimit?: Ratelimit;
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
 * Sliding-window burst limiter for verified users (10 requests per minute).
 */
export function getUserAuditRatelimit(): Ratelimit {
  if (!globalForRedis.userAuditRatelimit) {
    globalForRedis.userAuditRatelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      prefix: "rl:audit:user",
    });
  }
  return globalForRedis.userAuditRatelimit;
}

/**
 * Sliding-window burst limiter for guest demo IPs (5 requests per minute).
 */
export function getGuestAuditRatelimit(): Ratelimit {
  if (!globalForRedis.guestAuditRatelimit) {
    globalForRedis.guestAuditRatelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(5, "1 m"),
      prefix: "rl:audit:guest",
    });
  }
  return globalForRedis.guestAuditRatelimit;
}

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

function getGuestIpKey(fingerprintHash: string): string {
  return `guest:ip:${fingerprintHash}`;
}

export async function getGuestIpUsed(fingerprintHash: string): Promise<boolean> {
  try {
    const val = await getRedis().get<string | number>(getGuestIpKey(fingerprintHash));
    return Number(val ?? 0) >= 1;
  } catch {
    return false;
  }
}

export async function setGuestIpUsed(fingerprintHash: string): Promise<void> {
  try {
    await getRedis().set(getGuestIpKey(fingerprintHash), "1", {
      ex: 60 * 60 * 24 * 30,
    });
  } catch {
    // Non-fatal backup; Neon guest_usage remains authoritative
  }
}

export async function clearGuestIpUsed(fingerprintHash: string): Promise<void> {
  try {
    await getRedis().del(getGuestIpKey(fingerprintHash));
  } catch {
    // Non-fatal rollback cleanup
  }
}
