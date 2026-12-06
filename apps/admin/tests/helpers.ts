import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AppType } from '../src/server/app';
import { createApp } from '../src/server/app';
import type { DatabaseHandle } from '../src/server/db/client';
import { createDatabase } from '../src/server/db/client';
import { migrateDatabase } from '../src/server/db/migrate';
import type { AppConfig } from '../src/server/env';

export const SETUP_TOKEN = 'test-setup-token-1234567890';

export interface TestContext {
	app: AppType;
	database: DatabaseHandle;
	config: AppConfig;
	cleanup: () => void;
}

export function createTestContext(): TestContext {
	const directory = mkdtempSync(join(tmpdir(), 'admin-test-'));
	const databasePath = join(directory, 'test.db');
	const database = createDatabase(databasePath);

	migrateDatabase(database.db, './drizzle');

	const config: AppConfig = {
		nodeEnv: 'test',
		port: 0,
		databasePath,
		appOrigins: ['https://admin.example.com'],
		setupToken: SETUP_TOKEN,
		sessionTtlHours: 1,
		cookieSecure: false,
		trustProxy: false,
		migrationsDir: './drizzle',
		adminDistDir: './dist/admin'
	};

	const app = createApp({ db: database.db, config, setupToken: SETUP_TOKEN });

	return {
		app,
		database,
		config,
		cleanup: () => {
			database.close();
			rmSync(directory, { recursive: true, force: true });
		}
	};
}

export function sessionCookie(response: Response): string {
	const header = response.headers.get('set-cookie');
	if (!header) throw new Error('Expected a Set-Cookie header.');

	const value = header.split(';')[0];
	if (!value) throw new Error('Expected a session cookie value.');
	return value;
}

export function cookieToken(cookie: string): string {
	const separator = cookie.indexOf('=');
	if (separator === -1) throw new Error('Invalid cookie.');
	return decodeURIComponent(cookie.slice(separator + 1));
}

export function jsonRequest(body: unknown, init: RequestInit = {}): RequestInit {
	const headers = new Headers(init.headers);
	headers.set('content-type', 'application/json');

	return {
		...init,
		method: init.method ?? 'POST',
		headers,
		body: JSON.stringify(body)
	};
}

export function authHeaders(cookie: string): Record<string, string> {
	return { cookie };
}
