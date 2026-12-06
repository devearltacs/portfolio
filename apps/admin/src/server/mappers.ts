import type { ProjectDto, SettingsDto, UserDto } from '../shared/types';
import type { ProjectRow, SettingsRow, UserRow } from './db/schema';

export function toUserDto(row: Pick<UserRow, 'id' | 'name' | 'email' | 'createdAt'>): UserDto {
	return {
		id: row.id,
		name: row.name,
		email: row.email,
		createdAt: row.createdAt.toISOString()
	};
}

export function toSettingsDto(row: SettingsRow): SettingsDto {
	return {
		name: row.name,
		role: row.role,
		description: row.description,
		email: row.email,
		location: row.location,
		availability: row.availability,
		siteUrl: row.siteUrl,
		socials: row.socials,
		design: {
			showHero: row.showHero,
			showMarquee: row.showMarquee,
			showProjects: row.showProjects,
			showAbout: row.showAbout,
			showBusinessCard: row.showBusinessCard,
			showContact: row.showContact,
			showSocialLinks: row.showSocialLinks,
			showAvailability: row.showAvailability
		},
		updatedAt: row.updatedAt.toISOString()
	};
}

export function toProjectDto(row: ProjectRow, position: number): ProjectDto {
	return {
		id: row.id,
		slug: row.slug,
		index: String(position + 1).padStart(2, '0'),
		title: row.title,
		year: row.year,
		category: row.category,
		summary: row.summary,
		role: row.role,
		client: row.client,
		duration: row.duration,
		services: row.services,
		pattern: row.pattern,
		body: row.body,
		url: row.url,
		repository: row.repository,
		published: row.published,
		featured: row.featured,
		sortOrder: row.sortOrder,
		createdAt: row.createdAt.toISOString(),
		updatedAt: row.updatedAt.toISOString()
	};
}
