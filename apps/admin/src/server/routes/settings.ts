import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { requireAuth } from '../auth/middleware';
import type { AppEnv } from '../auth/middleware';
import type { AppDatabase } from '../db/client';
import { settings } from '../db/schema';
import type { SettingsInsert } from '../db/schema';
import { jsonError } from '../lib/errors';
import { jsonBody } from '../lib/validate';
import { toSettingsDto } from '../mappers';
import { getSettingsRow } from '../queries';
import { settingsPatchSchema } from '../schemas/settings';

export interface SettingsRouteDeps {
	db: AppDatabase;
}

export function settingsRoutes({ db }: SettingsRouteDeps) {
	const app = new Hono<AppEnv>();

	const routes = app
		.use('*', requireAuth(db))
		.get('/', (c) => {
			return c.json(toSettingsDto(getSettingsRow(db)));
		})
		.patch('/', jsonBody(settingsPatchSchema), (c) => {
			const input = c.req.valid('json');
			const update: Partial<SettingsInsert> = { updatedAt: new Date() };

			if (input.name !== undefined) update.name = input.name;
			if (input.role !== undefined) update.role = input.role;
			if (input.description !== undefined) update.description = input.description;
			if (input.email !== undefined) update.email = input.email;
			if (input.location !== undefined) update.location = input.location;
			if (input.availability !== undefined) update.availability = input.availability;
			if (input.siteUrl !== undefined) update.siteUrl = input.siteUrl;
			if (input.socials !== undefined) update.socials = input.socials;

			if (input.design) {
				const design = input.design;
				if (design.showHero !== undefined) update.showHero = design.showHero;
				if (design.showMarquee !== undefined) update.showMarquee = design.showMarquee;
				if (design.showProjects !== undefined) update.showProjects = design.showProjects;
				if (design.showAbout !== undefined) update.showAbout = design.showAbout;
				if (design.showBusinessCard !== undefined)
					update.showBusinessCard = design.showBusinessCard;
				if (design.showContact !== undefined) update.showContact = design.showContact;
				if (design.showSocialLinks !== undefined) update.showSocialLinks = design.showSocialLinks;
				if (design.showAvailability !== undefined)
					update.showAvailability = design.showAvailability;
			}

			const row = db.update(settings).set(update).where(eq(settings.id, 1)).returning().get();

			if (!row) {
				return jsonError(
					c,
					500,
					'NOT_INITIALIZED',
					'Settings have not been initialized. Complete setup first.'
				);
			}

			return c.json(toSettingsDto(row));
		});

	return routes;
}
