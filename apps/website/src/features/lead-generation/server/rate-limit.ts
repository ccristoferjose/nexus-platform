/**
 * Fixed-window, in-memory rate limiter.
 *
 * Limitation: memory is per server instance, so on serverless hosting this
 * is best-effort. Production should add a durable limit (for example an
 * AWS WAF rate-based rule). See docs/architecture/security.md.
 */
export interface RateLimiter {
  /** Records an attempt and reports whether it is allowed. */
  check(key: string, now?: number): boolean;
}

export function createRateLimiter(limit: number, windowMs: number): RateLimiter {
  const windows = new Map<string, { start: number; count: number }>();

  return {
    check(key, now = Date.now()) {
      if (windows.size > 5000) {
        for (const [k, w] of windows) if (now - w.start >= windowMs) windows.delete(k);
      }
      const current = windows.get(key);
      if (!current || now - current.start >= windowMs) {
        windows.set(key, { start: now, count: 1 });
        return true;
      }
      current.count += 1;
      return current.count <= limit;
    },
  };
}
