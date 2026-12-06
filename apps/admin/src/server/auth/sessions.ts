import { and, eq, lt, ne } from 'drizzle-orm';
import type { UserDto } from '../../shared/types';
import type { AppDatabase } from '../db/client';
import { sessions, users } from '../db/schema';
import { randomToken, sha256 } from '../lib/crypto';

export interface SessionUser {
	sessionId: string;
	user: UserDto;
}

export function createSession(
	db: AppDatabase,
	userId: string,
	ttlHours: number
): { token: string; expiresAt: Date } {
	const token = randomToken(32);
	const id = sha256(token);
	const now = new Date();
	const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

	db.insert(sessions).values({ id, userId, expiresAt, createdAt: now }).run();

	return { token, expiresAt };
}

export function deleteSessionByToken(db: AppDatabase, token: string): void {
	db.delete(sessions)
		.where(eq(sessions.id, sha256(token)))
		.run();
}

export function deleteSessionById(db: AppDatabase, sessionId: string): void {
	db.delete(sessions).where(eq(sessions.id, sessionId)).run();
}

export function findSessionUser(db: AppDatabase, token: string): SessionUser | null {
	const row = db
		.select({
			sessionId: sessions.id,
			expiresAt: sessions.expiresAt,
			userId: users.id,
			name: users.name,
			email: users.email,
			createdAt: users.createdAt
		})
		.from(sessions)
		.innerJoin(users, eq(sessions.userId, users.id))
		.where(eq(sessions.id, sha256(token)))
		.get();

	if (!row) return null;

	if (row.expiresAt.getTime() <= Date.now()) {
		db.delete(sessions).where(eq(sessions.id, row.sessionId)).run();
		return null;
	}

	return {
		sessionId: row.sessionId,
		user: {
			id: row.userId,
			name: row.name,
			email: row.email,
			createdAt: row.createdAt.toISOString()
		}
	};
}

export function cleanupExpiredSessions(db: AppDatabase): void {
	db.delete(sessions).where(lt(sessions.expiresAt, new Date())).run();
}

export function revokeUserSessions(
	db: AppDatabase,
	userId: string,
	exceptSessionId?: string
): void {
	const condition = exceptSessionId
		? and(eq(sessions.userId, userId), ne(sessions.id, exceptSessionId))
		: eq(sessions.userId, userId);

	db.delete(sessions).where(condition).run();
}
