import { z } from 'zod';

const booleanString = z.enum(['true', 'false']).transform((value) => value === 'true');

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
	DATABASE_PATH: z.string().min(1).default('./data/portfolio.db'),
	APP_ORIGINS: z.string().default(''),
	SETUP_TOKEN: z.string().min(16, 'SETUP_TOKEN must be at least 16 characters long.').optional(),
	SESSION_TTL_HOURS: z.coerce
		.number()
		.int()
		.min(1)
		.max(24 * 30)
		.default(168),
	COOKIE_SECURE: booleanString.optional(),
	TRUST_PROXY: booleanString.default(false),
	MIGRATIONS_DIR: z.string().min(1).default('./drizzle'),
	ADMIN_DIST_DIR: z.string().min(1).default('./dist/admin')
});

export type NodeEnv = 'development' | 'test' | 'production';

export interface AppConfig {
	nodeEnv: NodeEnv;
	port: number;
	databasePath: string;
	appOrigins: string[];
	setupToken?: string;
	sessionTtlHours: number;
	cookieSecure: boolean;
	trustProxy: boolean;
	migrationsDir: string;
	adminDistDir: string;
}

function normalizeOrigin(origin: string): string {
	try {
		return new URL(origin).origin;
	} catch {
		return origin.replace(/\/+$/, '');
	}
}

export function parseConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
	const result = envSchema.safeParse(source);
	if (!result.success) {
		const details = result.error.issues
			.map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
			.join('\n');
		throw new Error(`Invalid environment configuration:\n${details}`);
	}

	const env = result.data;

	return {
		nodeEnv: env.NODE_ENV,
		port: env.PORT,
		databasePath: env.DATABASE_PATH,
		appOrigins: env.APP_ORIGINS.split(',')
			.map((origin) => origin.trim())
			.filter(Boolean)
			.map(normalizeOrigin),
		...(env.SETUP_TOKEN ? { setupToken: env.SETUP_TOKEN } : {}),
		sessionTtlHours: env.SESSION_TTL_HOURS,
		cookieSecure: env.COOKIE_SECURE ?? env.NODE_ENV === 'production',
		trustProxy: env.TRUST_PROXY,
		migrationsDir: env.MIGRATIONS_DIR,
		adminDistDir: env.ADMIN_DIST_DIR
	};
}

export function loadConfig(): AppConfig {
	try {
		process.loadEnvFile();
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
	}

	return parseConfig();
}
