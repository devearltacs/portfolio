import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { EMPTY_SETTINGS } from '../../shared/constants';
import type { AppDatabase } from '../db/client';
import { jsonError } from '../lib/errors';
import { pathParams, queryParams } from '../lib/validate';
import { toProjectDto, toSettingsDto } from '../mappers';
import { getSettingsRow, listProjectRows } from '../queries';
import { projectSlugParamSchema, publicProjectsQuerySchema } from '../schemas/projects';
import { isInitialized } from '../setup-token';

export interface PublicRouteDeps {
	db: AppDatabase;
}

export function publicRoutes({ db }: PublicRouteDeps) {
	const app = new Hono();

	const publicSettings = () =>
		isInitialized(db) ? toSettingsDto(getSettingsRow(db)) : EMPTY_SETTINGS;

	const routes = app
		.use('*', cors({ origin: '*' }))
		.use('*', async (c, next) => {
			await next();
			c.header('Cache-Control', 'public, max-age=30, stale-while-revalidate=300');
		})
		.get('/settings', (c) => {
			return c.json(publicSettings());
		})
		.get('/projects', queryParams(publicProjectsQuerySchema), (c) => {
			const { featured, limit } = c.req.valid('query');
			let rows = listProjectRows(db, { publishedOnly: true });

			if (featured !== undefined) {
				const wanted = featured === 'true';
				rows = rows.filter((row) => row.featured === wanted);
			}

			if (limit !== undefined) {
				rows = rows.slice(0, limit);
			}

			return c.json({ projects: rows.map((row, index) => toProjectDto(row, index)) });
		})
		.get('/projects/:slug', pathParams(projectSlugParamSchema), (c) => {
			const { slug } = c.req.valid('param');
			const rows = listProjectRows(db, { publishedOnly: true });
			const position = rows.findIndex((row) => row.slug === slug);

			if (position === -1) {
				return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
			}

			const row = rows[position];
			if (!row) {
				return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
			}

			return c.json(toProjectDto(row, position));
		})
		.get('/site', (c) => {
			const rows = listProjectRows(db, { publishedOnly: true });

			return c.json({
				initialized: isInitialized(db),
				settings: publicSettings(),
				projects: rows.map((row, index) => toProjectDto(row, index))
			});
		});

	return routes;
}
