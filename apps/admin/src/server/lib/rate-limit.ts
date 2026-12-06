import type { Context, MiddlewareHandler } from 'hono';
import { jsonError } from './errors';

interface Bucket {
	count: number;
	resetAt: number;
}

const buckets = new Map<string, Bucket>();

function prune(now: number): void {
	if (buckets.size < 5000) return;

	for (const [key, bucket] of buckets) {
		if (bucket.resetAt <= now) buckets.delete(key);
	}
}

export interface RateLimitOptions {
	windowMs: number;
	max: number;
	key: (c: Context) => string;
	message?: string;
}

/**
 * A small in-memory fixed-window limiter. It is intentionally dependency
 * free and is suitable for the single-process deployment this project
 * targets. If you run multiple instances, put a shared limiter in front.
 */
export function rateLimit(options: RateLimitOptions): MiddlewareHandler {
	return async (c, next) => {
		const now = Date.now();
		prune(now);

		const key = options.key(c);
		const existing = buckets.get(key);

		if (!existing || existing.resetAt <= now) {
			const resetAt = now + options.windowMs;
			buckets.set(key, { count: 1, resetAt });
			c.header('X-RateLimit-Limit', String(options.max));
			c.header('X-RateLimit-Remaining', String(Math.max(0, options.max - 1)));
			c.header('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));
			await next();
			return;
		}

		existing.count += 1;
		const remaining = Math.max(0, options.max - existing.count);
		c.header('X-RateLimit-Limit', String(options.max));
		c.header('X-RateLimit-Remaining', String(remaining));
		c.header('X-RateLimit-Reset', String(Math.ceil(existing.resetAt / 1000)));

		if (existing.count > options.max) {
			const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
			c.header('Retry-After', String(retryAfter));
			return jsonError(
				c,
				429,
				'RATE_LIMITED',
				options.message ?? 'Too many requests. Try again later.'
			);
		}

		await next();
	};
}
