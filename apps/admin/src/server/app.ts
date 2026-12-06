import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import type { AppEnv } from './auth/middleware';
import type { AppDatabase } from './db/client';
import type { AppConfig } from './env';
import { errorBody, jsonError } from './lib/errors';
import { isAllowedOrigin } from './lib/request';
import { authRoutes } from './routes/auth';
import { projectRoutes } from './routes/projects';
import { publicRoutes } from './routes/public';
import { settingsRoutes } from './routes/settings';
import { setupRoutes } from './routes/setup';
import { isInitialized } from './setup-token';

const SERVICE_NAME = 'admin';
const SERVICE_VERSION = '0.1.0';

export interface AppDeps {
	db: AppDatabase;
	config: AppConfig;
	/** The expected one-time setup token, or null once setup is complete. */
	setupToken: string | null;
}

export function createApp({ db, config, setupToken }: AppDeps) {
	const app = new Hono<AppEnv>();

	if (config.nodeEnv !== 'test') {
		app.use('*', logger());
	}

	app.use(
		'*',
		secureHeaders({
			contentSecurityPolicy: {
				defaultSrc: ["'self'"],
				baseUri: ["'self'"],
				connectSrc: ["'self'"],
				fontSrc: ["'self'", 'data:'],
				formAction: ["'self'"],
				frameAncestors: ["'none'"],
				imgSrc: ["'self'", 'data:', 'https:'],
				objectSrc: ["'none'"],
				scriptSrc: ["'self'"],
				styleSrc: ["'self'", "'unsafe-inline'"]
			},
			crossOriginEmbedderPolicy: false,
			referrerPolicy: 'no-referrer',
			xFrameOptions: 'DENY',
			...(config.nodeEnv === 'production' ? {} : { strictTransportSecurity: false })
		})
	);

	app.use(
		'/api/*',
		bodyLimit({
			maxSize: 1024 * 1024,
			onError: (c) => jsonError(c, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.')
		})
	);

	// Reject cross-site mutations. Same-origin requests are matched against the
	// Host header, which works both with the Vite dev proxy and in production.
	// Requests without an Origin header (CLI, curl, server-to-server) pass through.
	app.use('/api/*', async (c, next) => {
		const method = c.req.method.toUpperCase();
		const mutating = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';

		if (mutating && !isAllowedOrigin(c, config)) {
			return jsonError(c, 403, 'FORBIDDEN_ORIGIN', 'The request origin is not allowed.');
		}

		await next();
	});

	app.get('/api/health', (c) => {
		c.header('Cache-Control', 'no-store');
		return c.json({
			ok: true,
			service: SERVICE_NAME,
			version: SERVICE_VERSION,
			initialized: isInitialized(db)
		});
	});

	app.get('/api', (c) => {
		return c.json({
			name: SERVICE_NAME,
			version: SERVICE_VERSION,
			initialized: isInitialized(db),
			endpoints: {
				health: 'GET /api/health',
				setup: 'GET /api/setup/status, POST /api/setup',
				auth: 'POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me, PATCH /api/auth/password',
				settings: 'GET /api/settings, PATCH /api/settings',
				projects:
					'GET /api/projects, POST /api/projects, GET /api/projects/:id, PATCH /api/projects/:id, DELETE /api/projects/:id',
				public:
					'GET /api/public/site, GET /api/public/settings, GET /api/public/projects, GET /api/public/projects/:slug'
			}
		});
	});

	// Register the API routes in a chain so the merged route schema is
	// preserved in the exported type. This is what gives the admin SPA
	// end-to-end type safety through `hc<AppType>()`.
	const apiRoutes = app
		.route('/api/setup', setupRoutes({ db, config, setupToken }))
		.route('/api/auth', authRoutes({ db, config }))
		.route('/api/settings', settingsRoutes({ db }))
		.route('/api/projects', projectRoutes({ db }))
		.route('/api/public', publicRoutes({ db }));

	const adminIndexPath = join(config.adminDistDir, 'index.html');
	const hasBuiltAdmin = existsSync(adminIndexPath);

	if (hasBuiltAdmin) {
		const adminHtml = readFileSync(adminIndexPath, 'utf8');

		app.use('/assets/*', async (c, next) => {
			await next();
			c.header('Cache-Control', 'public, max-age=31536000, immutable');
		});

		app.use('*', serveStatic({ root: config.adminDistDir }));

		app.get('*', (c) => {
			if (c.req.path.startsWith('/api')) {
				return jsonError(c, 404, 'NOT_FOUND', 'Route not found.');
			}

			c.header('Cache-Control', 'no-cache');
			return c.html(adminHtml);
		});
	} else {
		app.get('/', (c) => {
			return c.json({
				name: SERVICE_NAME,
				version: SERVICE_VERSION,
				message:
					'The admin UI has not been built. Run `pnpm dev` and open http://localhost:5173, or run `pnpm build` and restart.'
			});
		});
	}

	app.notFound((c) => jsonError(c, 404, 'NOT_FOUND', 'Route not found.'));

	app.onError((error, c) => {
		if (error instanceof HTTPException) {
			return c.json(errorBody('HTTP_ERROR', error.message), error.status);
		}

		if (error instanceof SyntaxError) {
			return jsonError(c, 400, 'INVALID_JSON', 'The request body is not valid JSON.');
		}

		console.error(`[${SERVICE_NAME}] Unhandled error:`, error);
		return jsonError(c, 500, 'INTERNAL_ERROR', 'An unexpected error occurred.');
	});

	return apiRoutes;
}

export type AppType = ReturnType<typeof createApp>;
