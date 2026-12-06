import type { SettingsDto } from '@portfolio/content';

// Bundled fallback used only when the admin API is unreachable or the admin
// has not been initialized yet. Live content comes from `#lib/content`.
export const fallbackSite: SettingsDto = {
	name: 'Earl Tacogdoy',
	role: 'Software Engineer',
	description:
		'A developer of 6 years focused on websites and mobile applications. An aspiring game developer',
	email: 'earltacogdoy@gmail.com',
	location: 'Remote / Worldwide',
	availability: 'Open for select projects — 2026',
	siteUrl: 'https://example.com',
	socials: [
		{ label: 'GitHub', url: 'https://github.com/devearltacs' },
		{ label: 'LinkedIn', url: 'https://linkedin.com' },
		{ label: 'Instagram', url: 'https://instagram.com' }
	],
	design: {
		showHero: true,
		showMarquee: true,
		showProjects: true,
		showAbout: true,
		showBusinessCard: true,
		showContact: true,
		showSocialLinks: true,
		showAvailability: true
	},
	updatedAt: '2026-01-01T00:00:00.000Z'
};

export type Site = SettingsDto;
