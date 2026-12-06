import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { clearSessionCookie, SESSION_COOKIE, setSessionCookie } from '../auth/cookies';
import { requireAuth } from '../auth/middleware';
import { hashPassword, verifyPassword } from '../auth/password';
import {
	cleanupExpiredSessions,
	createSession,
	deleteSessionById,
	deleteSessionByToken,
	revokeUserSessions
} from '../auth/sessions';
import type { AppEnv } from '../auth/middleware';
import type { AppDatabase } from '../db/client';
import { users } from '../db/schema';
import type { AppConfig } from '../env';
import { jsonError } from '../lib/errors';
import { rateLimit } from '../lib/rate-limit';
import { clientIp } from '../lib/request';
import { jsonBody } from '../lib/validate';
import { toUserDto } from '../mappers';
import { changePasswordSchema, loginSchema } from '../schemas/auth';

export interface AuthRouteDeps {
	db: AppDatabase;
	config: AppConfig;
}

export function authRoutes({ db, config }: AuthRouteDeps) {
	const app = new Hono<AppEnv>();

	const routes = app
		.post(
			'/login',
			rateLimit({
				windowMs: 15 * 60 * 1000,
				max: 10,
				key: (c) => `login:${clientIp(c, config)}`,
				message: 'Too many sign-in attempts. Try again later.'
			}),
			jsonBody(loginSchema),
			async (c) => {
				const input = c.req.valid('json');
				const user = db.select().from(users).where(eq(users.email, input.email)).get();

				if (!user) {
					// Keep the response time similar whether or not the account exists.
					await hashPassword(input.password);
					return jsonError(c, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
				}

				const valid = await verifyPassword(input.password, user.passwordHash);
				if (!valid) {
					return jsonError(c, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
				}

				const previousToken = getCookie(c, SESSION_COOKIE);
				if (previousToken) deleteSessionByToken(db, previousToken);

				cleanupExpiredSessions(db);

				const session = createSession(db, user.id, config.sessionTtlHours);
				setSessionCookie(c, session.token, config);

				return c.json({ user: toUserDto(user) });
			}
		)
		.post('/logout', (c) => {
			const token = getCookie(c, SESSION_COOKIE);
			if (token) deleteSessionByToken(db, token);
			clearSessionCookie(c, config);
			return c.json({ ok: true });
		})
		.get('/me', requireAuth(db), (c) => {
			return c.json({ user: c.get('user') });
		})
		.patch('/password', requireAuth(db), jsonBody(changePasswordSchema), async (c) => {
			const input = c.req.valid('json');
			const currentUser = c.get('user');
			const user = db.select().from(users).where(eq(users.id, currentUser.id)).get();

			if (!user) {
				return jsonError(c, 401, 'UNAUTHORIZED', 'Your account no longer exists.');
			}

			const valid = await verifyPassword(input.currentPassword, user.passwordHash);
			if (!valid) {
				return jsonError(c, 400, 'INVALID_PASSWORD', 'Current password is incorrect.');
			}

			const passwordHash = await hashPassword(input.newPassword);
			const now = new Date();

			db.update(users).set({ passwordHash, updatedAt: now }).where(eq(users.id, user.id)).run();

			revokeUserSessions(db, user.id, c.get('sessionId'));

			return c.json({ ok: true });
		});

	return routes;
}
