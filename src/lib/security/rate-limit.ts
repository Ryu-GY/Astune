import { AppError } from "@/lib/errors/app-error";

type Rule = { limit: number; windowMs: number };
type Entry = { count: number; resetAt: number };

const MINUTE = 60_000;

/** Per-IP limits by API path prefix; the first matching prefix wins. */
export const API_RATE_LIMITS: ReadonlyArray<readonly [prefix: string, rule: Rule]> = [
  // Each preview runs a full astronomy calculation on the shared calculation server.
  ["/api/v1/readings/preview", { limit: 20, windowMs: MINUTE }],
  // A compatibility check runs two calculations.
  ["/api/v1/compatibility", { limit: 10, windowMs: MINUTE }],
  // Location lookups may reach the external geocoder.
  ["/api/v1/locations", { limit: 30, windowMs: MINUTE }],
  ["/api/v1/horoscopes", { limit: 30, windowMs: MINUTE }],
  // Each night view samples one star and the Sun 145 times on the calculation server.
  ["/api/v1/stars/night", { limit: 20, windowMs: MINUTE }],
  ["/api/v1/admin", { limit: 60, windowMs: MINUTE }],
  ["/api/", { limit: 120, windowMs: MINUTE }],
];

const MAX_TRACKED_KEYS = 10_000;

/**
 * Fixed-window counter kept in memory. On serverless hosting each warm instance counts on its own,
 * so this limits bursts from one client rather than enforcing an exact global quota.
 */
export class RateLimiter {
  private readonly entries = new Map<string, Entry>();
  constructor(private readonly now: () => number = Date.now) {}

  /** Returns seconds to wait when the request is over the limit, otherwise null. */
  hit(key: string, { limit, windowMs }: Rule): number | null {
    const now = this.now();
    let entry = this.entries.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      this.entries.delete(key);
      this.entries.set(key, entry);
      // Map keeps insertion order, so the oldest windows are dropped first to bound memory.
      while (this.entries.size > MAX_TRACKED_KEYS) this.entries.delete(this.entries.keys().next().value!);
    }
    entry.count += 1;
    return entry.count > limit ? Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) : null;
  }
}

/** Client IP as reported by the hosting proxy (Vercel sets x-forwarded-for / x-real-ip). */
export function clientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim();
  return ip && ip.length <= 64 && /^[0-9a-fA-F:.]+$/.test(ip) ? ip : null;
}

const limiter = new RateLimiter();

/** Throws RATE_LIMITED when this client exceeds the limit for the request path. */
export function enforceApiRateLimit(request: Request, store: RateLimiter = limiter) {
  // Requests without a proxy-supplied client IP (local tools, tests) cannot be attributed to a client.
  const ip = clientIp(request.headers);
  if (!ip) return;
  const path = new URL(request.url).pathname;
  const match = API_RATE_LIMITS.find(([prefix]) => path.startsWith(prefix));
  if (!match) return;
  const [prefix, rule] = match;
  const retryAfter = store.hit(`${prefix}|${ip}`, rule);
  if (retryAfter !== null) {
    throw new AppError("요청이 너무 많습니다.", { statusCode: 429, code: "RATE_LIMITED", details: { retryAfter } });
  }
}
