import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import type { UserRow } from '../db/schema';
import { settings, users } from '../db/schema';
import type { AppEnv } from '../auth/middleware';
import { setSessionCookie } from '../auth/cookies';
import { hashPassword } from '../auth/password';
import { createSession } from '../auth/sessions';
import type { AppDatabase } from '../db/client';
import type { AppConfig } from '../env';
import { safeEqual } from '../lib/crypto';
import { jsonError } from '../lib/errors';
import { rateLimit } from '../lib/rate-limit';
import { clientIp } from '../lib/request';
import { jsonBody } from '../lib/validate';
import { toUserDto } from '../mappers';
import { setupSchema } from '../schemas/auth';
import { deleteSetupToken, isInitialized } from '../setup-token';

class SetupAlreadyCompleteError extends Error {}

export interface SetupRouteDeps {
	db: AppDatabase;
	config: AppConfig;
	setupToken: string | null;
}

export function setupRoutes({ db, config, setupToken }: SetupRouteDeps) {
	const app = new Hono<AppEnv>();

	const routes = app
		.get('/status', (c) => {
			const initialized = isInitialized(db);
			return c.json({ initialized, setupRequired: !initialized });
		})
		.post(
			'/',
			rateLimit({
				windowMs: 15 * 60 * 1000,
				max: 10,
				key: (c) => `setup:${clientIp(c, config)}`,
				message: 'Too many setup attempts. Try again later.'
			}),
			jsonBody(setupSchema),
			async (c) => {
				if (isInitialized(db)) {
					return jsonError(c, 409, 'SETUP_COMPLETE', 'Admin has already been initialized.');
				}

				if (!setupToken) {
					return jsonError(
						c,
						503,
						'SETUP_DISABLED',
						'Setup is not available. Set SETUP_TOKEN and restart the server.'
					);
				}

				const input = c.req.valid('json');

				if (!safeEqual(input.setupToken, setupToken)) {
					return jsonError(c, 403, 'INVALID_SETUP_TOKEN', 'The setup token is not valid.');
				}

				const passwordHash = await hashPassword(input.password);
				const now = new Date();

				try {
					const user: UserRow = db.transaction((tx) => {
						const existing = tx.select({ id: users.id }).from(users).limit(1).get();
						if (existing) throw new SetupAlreadyCompleteError();

						const userId = randomUUID();

						tx.insert(users)
							.values({
								id: userId,
								name: input.adminName,
								email: input.email,
								passwordHash,
								createdAt: now,
								updatedAt: now
							})
							.run();

						tx.insert(settings)
							.values({
								id: 1,
								name: input.siteName,
								role: input.role,
								description: input.description,
								email: input.email,
								location: input.location,
								availability: '',
								siteUrl: input.siteUrl,
								updatedAt: now
							})
							.run();

						const created = tx.select().from(users).where(eq(users.id, userId)).get();
						if (!created) throw new Error('Failed to create the admin user.');
						return created;
					});

					deleteSetupToken(db);

					const session = createSession(db, user.id, config.sessionTtlHours);
					setSessionCookie(c, session.token, config);

					return c.json({ user: toUserDto(user) }, 201);
				} catch (error) {
					if (error instanceof SetupAlreadyCompleteError) {
						return jsonError(c, 409, 'SETUP_COMPLETE', 'Admin has already been initialized.');
					}

					throw error;
				}
			}
		);

	return routes;
}
