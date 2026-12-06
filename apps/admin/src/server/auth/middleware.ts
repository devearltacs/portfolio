import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import type { UserDto } from '../../shared/types';
import type { AppDatabase } from '../db/client';
import { jsonError } from '../lib/errors';
import { SESSION_COOKIE } from './cookies';
import { findSessionUser } from './sessions';

export type AppEnv = {
	Variables: {
		user: UserDto;
		sessionId: string;
	};
};

export function requireAuth(db: AppDatabase): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		const token = getCookie(c, SESSION_COOKIE);
		if (!token) {
			return jsonError(c, 401, 'UNAUTHORIZED', 'Authentication required.');
		}

		const session = findSessionUser(db, token);
		if (!session) {
			return jsonError(c, 401, 'UNAUTHORIZED', 'Your session has expired. Please sign in again.');
		}

		c.set('user', session.user);
		c.set('sessionId', session.sessionId);

		await next();
	};
}
