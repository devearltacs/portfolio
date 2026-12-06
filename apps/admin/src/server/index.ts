import { serve } from '@hono/node-server';
import { cleanupExpiredSessions } from './auth/sessions';
import { createApp } from './app';
import { createDatabase } from './db/client';
import { migrateDatabase } from './db/migrate';
import { loadConfig } from './env';
import { resolveSetupToken } from './setup-token';
import type { AppConfig } from './env';

function setupUrl(config: AppConfig): string {
	if (config.nodeEnv === 'development') return 'http://localhost:5174';
	return `http://localhost:${config.port}`;
}

function printSetupBanner(token: string, config: AppConfig): void {
	console.log(`
┌────────────────────────────────────────────────────────────────────┐
│  admin is ready for first-time setup.                               │
│                                                                    │
│  Open:   ${setupUrl(config).padEnd(57)}│
│  Token:  ${token.padEnd(57)}│
│                                                                    │
│  This one-time token is stored until setup completes.              │
│  Set SETUP_TOKEN in .env to use a fixed token instead.             │
└────────────────────────────────────────────────────────────────────┘
`);
}

const config = loadConfig();
const database = createDatabase(config.databasePath);

try {
	migrateDatabase(database.db, config.migrationsDir);
} catch (error) {
	console.error(
		'Failed to apply database migrations. Run `pnpm db:generate` to create them first.\n',
		error
	);
	database.close();
	process.exit(1);
}

cleanupExpiredSessions(database.db);

const resolvedSetupToken = resolveSetupToken(database.db, config);
const app = createApp({
	db: database.db,
	config,
	setupToken: resolvedSetupToken?.token ?? null
});

if (resolvedSetupToken) {
	if (resolvedSetupToken.generated) {
		printSetupBanner(resolvedSetupToken.token, config);
	} else {
		console.log('First-time setup required. Use the SETUP_TOKEN value from your environment.');
	}
}

const server = serve(
	{
		fetch: app.fetch,
		port: config.port
	},
	(info) => {
		console.log(`admin API listening on http://localhost:${info.port}`);
		console.log(`Environment: ${config.nodeEnv}`);
	}
);

server.on('error', (error) => {
	console.error('Failed to start the server:', error);
	database.close();
	process.exit(1);
});

const cleanupTimer = setInterval(() => cleanupExpiredSessions(database.db), 60 * 60 * 1000);
cleanupTimer.unref();

let shuttingDown = false;

function shutdown(signal: string): void {
	if (shuttingDown) return;
	shuttingDown = true;

	console.log(`\nReceived ${signal}. Shutting down...`);
	clearInterval(cleanupTimer);

	server.close(() => {
		database.close();
		process.exit(0);
	});

	const forceExit = setTimeout(() => {
		database.close();
		process.exit(1);
	}, 5000);
	forceExit.unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
