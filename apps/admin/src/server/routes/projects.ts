import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { requireAuth } from '../auth/middleware';
import type { AppEnv } from '../auth/middleware';
import type { AppDatabase } from '../db/client';
import { projects } from '../db/schema';
import { jsonError } from '../lib/errors';
import { jsonBody, pathParams } from '../lib/validate';
import { toProjectDto } from '../mappers';
import { getProjectPosition, listProjectRows, nextSortOrder, projectSlugExists } from '../queries';
import {
	projectCreateSchema,
	projectIdParamSchema,
	projectUpdateSchema
} from '../schemas/projects';

export interface ProjectRouteDeps {
	db: AppDatabase;
}

function isUniqueConstraint(error: unknown): boolean {
	return (
		typeof error === 'object' &&
		error !== null &&
		'code' in error &&
		String((error as { code: unknown }).code).includes('SQLITE_CONSTRAINT')
	);
}

export function projectRoutes({ db }: ProjectRouteDeps) {
	const app = new Hono<AppEnv>();

	const routes = app
		.use('*', requireAuth(db))
		.get('/', (c) => {
			const rows = listProjectRows(db);
			return c.json({ projects: rows.map((row, index) => toProjectDto(row, index)) });
		})
		.post('/', jsonBody(projectCreateSchema), (c) => {
			const input = c.req.valid('json');

			if (projectSlugExists(db, input.slug)) {
				return jsonError(c, 409, 'SLUG_TAKEN', 'A project with this slug already exists.');
			}

			const now = new Date();

			try {
				const row = db
					.insert(projects)
					.values({
						id: randomUUID(),
						...input,
						sortOrder: input.sortOrder ?? nextSortOrder(db),
						createdAt: now,
						updatedAt: now
					})
					.returning()
					.get();

				const position = getProjectPosition(db, row.id);
				return c.json(toProjectDto(row, position), 201);
			} catch (error) {
				if (isUniqueConstraint(error)) {
					return jsonError(c, 409, 'SLUG_TAKEN', 'A project with this slug already exists.');
				}
				throw error;
			}
		})
		.get('/:id', pathParams(projectIdParamSchema), (c) => {
			const { id } = c.req.valid('param');
			const row = db.select().from(projects).where(eq(projects.id, id)).get();

			if (!row) {
				return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
			}

			return c.json(toProjectDto(row, getProjectPosition(db, row.id)));
		})
		.patch('/:id', pathParams(projectIdParamSchema), jsonBody(projectUpdateSchema), (c) => {
			const { id } = c.req.valid('param');
			const input = c.req.valid('json');

			const existing = db
				.select({ id: projects.id })
				.from(projects)
				.where(eq(projects.id, id))
				.get();
			if (!existing) {
				return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
			}

			if (input.slug !== undefined && projectSlugExists(db, input.slug, id)) {
				return jsonError(c, 409, 'SLUG_TAKEN', 'A project with this slug already exists.');
			}

			try {
				const row = db
					.update(projects)
					.set({ ...input, updatedAt: new Date() })
					.where(eq(projects.id, id))
					.returning()
					.get();

				if (!row) {
					return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
				}

				return c.json(toProjectDto(row, getProjectPosition(db, row.id)));
			} catch (error) {
				if (isUniqueConstraint(error)) {
					return jsonError(c, 409, 'SLUG_TAKEN', 'A project with this slug already exists.');
				}
				throw error;
			}
		})
		.delete('/:id', pathParams(projectIdParamSchema), (c) => {
			const { id } = c.req.valid('param');
			const result = db.delete(projects).where(eq(projects.id, id)).run();

			if (result.changes === 0) {
				return jsonError(c, 404, 'PROJECT_NOT_FOUND', 'Project not found.');
			}

			return c.json({ ok: true });
		});

	return routes;
}
