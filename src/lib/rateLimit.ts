export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  retryAfterSeconds: number;
  headers: Record<string, string>;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const DEFAULT_LIMIT = 15;
const DEFAULT_WINDOW_MS = 60_000;

// Persist across hot reloads in dev so rate limits remain consistent.
const globalForRateLimit = globalThis as typeof globalThis & {
  __smartKrishiChatRateLimit?: Map<string, BucketEntry>;
};

const buckets = globalForRateLimit.__smartKrishiChatRateLimit ?? new Map<string, BucketEntry>();
if (!globalForRateLimit.__smartKrishiChatRateLimit) {
  globalForRateLimit.__smartKrishiChatRateLimit = buckets;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return '127.0.0.1';
}

export function checkIpRateLimit(
  ip: string,
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS,
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 1000) {
    for (const [key, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }

  let entry = buckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    buckets.set(ip, entry);
  }

  const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  if (entry.count >= limit) {
    const headers: Record<string, string> = {
      'Retry-After': String(resetSeconds),
      'X-RateLimit-Limit': String(limit),
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': String(Math.ceil(entry.resetAt / 1000)),
    };
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetSeconds,
      retryAfterSeconds: resetSeconds,
      headers,
    };
  }

  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);

  return {
    allowed: true,
    limit,
    remaining,
    resetSeconds,
    retryAfterSeconds: 0,
    headers: {
      'X-RateLimit-Limit': String(limit),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(Math.ceil(entry.resetAt / 1000)),
    },
  };
}
