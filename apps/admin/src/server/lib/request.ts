import type { Context } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { AppConfig } from '../env';

export function clientIp(c: Context, config: AppConfig): string {
	if (config.trustProxy) {
		const forwarded = c.req.header('x-forwarded-for');
		if (forwarded) {
			const first = forwarded.split(',')[0];
			if (first) return first.trim();
		}
	}

	try {
		return getConnInfo(c).remote.address ?? 'unknown';
	} catch {
		return 'unknown';
	}
}

export function isAllowedOrigin(c: Context, config: AppConfig): boolean {
	const origin = c.req.header('origin');
	if (!origin) return true;
	if (config.appOrigins.includes(origin)) return true;

	try {
		const parsed = new URL(origin);
		const host = c.req.header('host') ?? new URL(c.req.url).host;
		return Boolean(host && parsed.host === host);
	} catch {
		return false;
	}
}
