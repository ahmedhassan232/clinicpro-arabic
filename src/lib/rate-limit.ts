import { createHmac, randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";
import { getClientIp, hashRateLimitKey } from "@/lib/rate-limit-key";

export { getClientIp, hashRateLimitKey } from "@/lib/rate-limit-key";

const globalForRateLimit = globalThis as typeof globalThis & {
  __clinicProDevRateLimitSecret?: string;
  __clinicProWarnedRateLimitSecret?: boolean;
};

function getRateLimitSecret(): string {
  const configured = process.env.RATE_LIMIT_SECRET;
  if (configured) {
    if (configured.length < 32) throw new Error("RATE_LIMIT_SECRET must contain at least 32 characters");
    return configured;
  }
  if (process.env.NODE_ENV === "production" && !globalForRateLimit.__clinicProWarnedRateLimitSecret) {
    globalForRateLimit.__clinicProWarnedRateLimitSecret = true;
    console.warn("[RATE_LIMIT] RATE_LIMIT_SECRET is not configured; using ephemeral process secret");
  }
  globalForRateLimit.__clinicProDevRateLimitSecret ??= randomBytes(32).toString("hex");
  return globalForRateLimit.__clinicProDevRateLimitSecret;
}

export async function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  if (!Number.isInteger(options.limit) || options.limit < 1) {
    throw new RangeError("Rate-limit count must be a positive integer");
  }
  if (!Number.isFinite(options.windowMs) || options.windowMs <= 0) {
    throw new RangeError("Rate-limit window must be positive");
  }

  const secret = getRateLimitSecret();

  const now = new Date();
  const resetAt = new Date(now.getTime() + options.windowMs);
  const keyHash = hashRateLimitKey(options.key, secret);
  const [bucket] = await db.insert(rateLimits).values({
    keyHash,
    count: 1,
    resetAt,
  }).onConflictDoUpdate({
    target: rateLimits.keyHash,
    set: {
      count: sql`CASE
        WHEN ${rateLimits.resetAt} <= ${now} THEN 1
        ELSE LEAST(${rateLimits.count} + 1, ${options.limit + 1})
      END`,
      resetAt: sql`CASE
        WHEN ${rateLimits.resetAt} <= ${now} THEN ${resetAt}
        ELSE ${rateLimits.resetAt}
      END`,
    },
  }).returning({
    count: rateLimits.count,
    resetAt: rateLimits.resetAt,
  });

  if (!bucket || !Number.isInteger(bucket.count) || !(bucket.resetAt instanceof Date)) {
    throw new Error("Rate-limit storage returned an invalid bucket");
  }

  await db.delete(rateLimits).where(sql`${rateLimits.resetAt} <= ${now}`);
  const nowMs = now.getTime();
  const resetAtMs = bucket.resetAt.getTime();
  if (!Number.isFinite(resetAtMs)) {
    throw new Error("Rate-limit storage returned an invalid expiry");
  }

  return {
    allowed: bucket.count <= options.limit,
    remaining: Math.max(0, options.limit - bucket.count),
    retryAfterSeconds: Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000)),
  };
}

export function rateLimitResponse(retryAfterSeconds: number): Response {
  return Response.json(
    {
      ok: false,
      error: "طلبات كثيرة جدًا. برجاء الانتظار قليلًا ثم المحاولة مرة أخرى.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}
