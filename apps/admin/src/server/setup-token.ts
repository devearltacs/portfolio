import { eq } from 'drizzle-orm';
import type { AppDatabase } from './db/client';
import { appMeta, users } from './db/schema';
import type { AppConfig } from './env';
import { randomToken } from './lib/crypto';

const SETUP_TOKEN_KEY = 'setup_token';

export interface ResolvedSetupToken {
	token: string;
	/** True when the token was generated and stored by this server. */
	generated: boolean;
}

export function isInitialized(db: AppDatabase): boolean {
	return db.select({ id: users.id }).from(users).limit(1).get() !== undefined;
}

/**
 * Resolves the one-time setup token.
 *
 * - Once an admin exists, no token is resolved and setup is closed.
 * - If SETUP_TOKEN is set, it is used and never written to the database.
 * - Otherwise a random token is generated once and persisted so that it
 *   survives dev-server restarts. It is deleted after setup completes.
 */
export function resolveSetupToken(db: AppDatabase, config: AppConfig): ResolvedSetupToken | null {
	if (isInitialized(db)) return null;
	if (config.setupToken) return { token: config.setupToken, generated: false };

	const existing = db.select().from(appMeta).where(eq(appMeta.key, SETUP_TOKEN_KEY)).get();

	if (existing) return { token: existing.value, generated: true };

	const token = randomToken(24);
	const now = new Date();

	db.insert(appMeta)
		.values({ key: SETUP_TOKEN_KEY, value: token, updatedAt: now })
		.onConflictDoUpdate({
			target: appMeta.key,
			set: { value: token, updatedAt: now }
		})
		.run();

	return { token, generated: true };
}

export function deleteSetupToken(db: AppDatabase): void {
	db.delete(appMeta).where(eq(appMeta.key, SETUP_TOKEN_KEY)).run();
}
