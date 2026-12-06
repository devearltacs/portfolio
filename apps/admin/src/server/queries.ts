import { asc, eq } from 'drizzle-orm';
import type { AppDatabase } from './db/client';
import { projects, settings } from './db/schema';
import type { ProjectRow, SettingsRow } from './db/schema';

export function getSettingsRow(db: AppDatabase): SettingsRow {
	const row = db.select().from(settings).where(eq(settings.id, 1)).get();
	if (!row) {
		throw new Error('Settings have not been initialized. Complete setup first.');
	}

	return row;
}

export function listProjectRows(
	db: AppDatabase,
	options: { publishedOnly?: boolean } = {}
): ProjectRow[] {
	const base = db.select().from(projects);
	const query = options.publishedOnly ? base.where(eq(projects.published, true)) : base;

	return query.orderBy(asc(projects.sortOrder), asc(projects.createdAt)).all();
}

export function getProjectPosition(
	db: AppDatabase,
	projectId: string,
	options: { publishedOnly?: boolean } = {}
): number {
	return listProjectRows(db, options).findIndex((project) => project.id === projectId);
}

export function nextSortOrder(db: AppDatabase): number {
	const rows = db.select({ sortOrder: projects.sortOrder }).from(projects).all();
	return rows.reduce((highest, row) => Math.max(highest, row.sortOrder), 0) + 1;
}

export function projectSlugExists(db: AppDatabase, slug: string, exceptId?: string): boolean {
	const rows = db
		.select({ id: projects.id, slug: projects.slug })
		.from(projects)
		.where(eq(projects.slug, slug))
		.all();

	return rows.some((row) => row.id !== exceptId);
}
