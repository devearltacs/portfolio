import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { COVER_PATTERNS } from '../../shared/constants';
import type { SocialLink } from '../../shared/types';

export const users = sqliteTable(
	'users',
	{
		id: text('id').primaryKey(),
		name: text('name').notNull(),
		email: text('email').notNull(),
		passwordHash: text('password_hash').notNull(),
		createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
		updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [uniqueIndex('users_email_unique').on(table.email)]
);

export const sessions = sqliteTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
		createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('sessions_user_id_idx').on(table.userId),
		index('sessions_expires_at_idx').on(table.expiresAt)
	]
);

export const settings = sqliteTable('settings', {
	id: integer('id').primaryKey(),
	name: text('name').notNull(),
	role: text('role').notNull(),
	description: text('description').notNull(),
	email: text('email').notNull(),
	location: text('location').notNull().default(''),
	availability: text('availability').notNull().default(''),
	siteUrl: text('site_url').notNull().default(''),
	socials: text('socials', { mode: 'json' }).$type<SocialLink[]>().notNull().default([]),
	showHero: integer('show_hero', { mode: 'boolean' }).notNull().default(true),
	showMarquee: integer('show_marquee', { mode: 'boolean' }).notNull().default(true),
	showProjects: integer('show_projects', { mode: 'boolean' }).notNull().default(true),
	showAbout: integer('show_about', { mode: 'boolean' }).notNull().default(true),
	showBusinessCard: integer('show_business_card', { mode: 'boolean' }).notNull().default(true),
	showContact: integer('show_contact', { mode: 'boolean' }).notNull().default(true),
	showSocialLinks: integer('show_social_links', { mode: 'boolean' }).notNull().default(true),
	showAvailability: integer('show_availability', { mode: 'boolean' }).notNull().default(true),
	updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
});

export const projects = sqliteTable(
	'projects',
	{
		id: text('id').primaryKey(),
		slug: text('slug').notNull(),
		title: text('title').notNull(),
		year: text('year').notNull(),
		category: text('category').notNull(),
		summary: text('summary').notNull(),
		role: text('role').notNull(),
		client: text('client').notNull().default(''),
		duration: text('duration').notNull().default(''),
		services: text('services', { mode: 'json' }).$type<string[]>().notNull().default([]),
		pattern: text('pattern', { enum: COVER_PATTERNS }).notNull(),
		body: text('body', { mode: 'json' }).$type<string[]>().notNull().default([]),
		url: text('url').notNull().default(''),
		repository: text('repository').notNull().default(''),
		published: integer('published', { mode: 'boolean' }).notNull().default(true),
		featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
		sortOrder: integer('sort_order').notNull().default(0),
		createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
		updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		uniqueIndex('projects_slug_unique').on(table.slug),
		index('projects_published_idx').on(table.published),
		index('projects_sort_order_idx').on(table.sortOrder)
	]
);

export const appMeta = sqliteTable('app_meta', {
	key: text('key').primaryKey(),
	value: text('value').notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
});

export type UserRow = typeof users.$inferSelect;
export type UserInsert = typeof users.$inferInsert;
export type SessionRow = typeof sessions.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;
export type SettingsInsert = typeof settings.$inferInsert;
export type ProjectRow = typeof projects.$inferSelect;
export type ProjectInsert = typeof projects.$inferInsert;
export type AppMetaRow = typeof appMeta.$inferSelect;
