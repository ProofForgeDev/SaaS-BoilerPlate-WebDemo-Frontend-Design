/**
 * In-memory token-bucket / fixed-window rate limiter.
 *
 * Per-key counter resets after `windowMs`. Entries are garbage-collected
 * periodically so the Map doesn't grow unbounded.
 *
 * NOTE: This is process-local — fine for a single-instance demo. For multi-
 * instance deployments, swap with Redis or another shared store.
 */

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

const GC_INTERVAL_MS = 60_000;
let lastGc = Date.now();

function gc(now: number) {
  if (now - lastGc < GC_INTERVAL_MS) return;
  lastGc = now;
  for (const [k, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(k);
  }
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  /** Unix ms timestamp when the window resets. */
  reset: number;
  /** Total allowed requests in the window. */
  limit: number;
}

/**
 * Fixed-window rate limit. Returns success=false when the bucket is exhausted.
 *
 * @param key      Stable identifier (e.g. `apikey:${id}` or `ip:${ip}`)
 * @param limit    Max requests allowed in the window
 * @param windowMs Window length in milliseconds
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  gc(now);

  const existing = buckets.get(key);
  let bucket: Bucket;
  if (!existing || existing.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  } else {
    bucket = existing;
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const success = bucket.count <= limit;

  return {
    success,
    remaining,
    reset: bucket.resetAt,
    limit,
  };
}

/** Window constant — 1 minute. */
export const MINUTE = 60_000;

const PLAN_LIMITS: Record<string, number> = {
  free: 100,
  pro: 1000,
  enterprise: 0, // 0 = unlimited
};

/**
 * Rate limit by API key + plan. Returns the result + the limit used so
 * handlers can surface `X-RateLimit-*` headers to clients.
 */
export function rateLimitByApiKey(
  apiKeyId: string,
  plan: string = "free"
): RateLimitResult {
  const limit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
  if (limit === 0) {
    // Unlimited — short-circuit with a generous synthetic bucket so headers
    // still report a number.
    return { success: true, remaining: 999999, reset: Date.now() + MINUTE, limit: 999999 };
  }
  return rateLimit(`apikey:${apiKeyId}`, limit, MINUTE);
}

/** Convenience for IP-based rate limiting (e.g. unauthenticated endpoints). */
export function rateLimitByIp(ip: string, plan: string = "free"): RateLimitResult {
  const limit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
  if (limit === 0) {
    return { success: true, remaining: 999999, reset: Date.now() + MINUTE, limit: 999999 };
  }
  return rateLimit(`ip:${ip}`, limit, MINUTE);
}

export const RATE_LIMIT_PLAN_TABLE = [
  { plan: "Free", limit: "100 / min", note: "Hard cap, then 429" },
  { plan: "Pro", limit: "1,000 / min", note: "Burst-friendly" },
  { plan: "Enterprise", limit: "Unlimited", note: "Fair-use soft cap" },
];
