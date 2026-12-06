import type { CoverPattern, DesignSettings, SettingsDto } from './types.js';

export const COVER_PATTERNS = [
	'orbit',
	'grid',
	'wave',
	'type',
	'stack',
	'dots'
] as const satisfies readonly CoverPattern[];

export const COVER_PATTERN_LABELS: Record<CoverPattern, string> = {
	orbit: 'Orbit',
	grid: 'Grid',
	wave: 'Wave',
	type: 'Type',
	stack: 'Stack',
	dots: 'Dots'
};

/**
 * Placeholder settings returned by the public API before first-time setup.
 * Consumers should check `PublicSitePayload.initialized` before rendering it.
 */
export const EMPTY_SETTINGS: SettingsDto = {
	name: '',
	role: '',
	description: '',
	email: '',
	location: '',
	availability: '',
	siteUrl: '',
	socials: [],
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
	updatedAt: new Date(0).toISOString()
};

export interface DesignToggle {
	key: keyof DesignSettings;
	label: string;
	description: string;
}

export const DESIGN_TOGGLES: readonly DesignToggle[] = [
	{
		key: 'showHero',
		label: 'Hero section',
		description: 'The large introduction at the top of the home page.'
	},
	{
		key: 'showMarquee',
		label: 'Marquee strip',
		description: 'The scrolling band of words below the hero.'
	},
	{
		key: 'showProjects',
		label: 'Projects',
		description: 'Selected projects on the home page and the project index.'
	},
	{
		key: 'showAbout',
		label: 'About page',
		description: 'The about/profile page and its navigation link.'
	},
	{
		key: 'showBusinessCard',
		label: '3D business card',
		description: 'The interactive business card shown on the about page.'
	},
	{
		key: 'showContact',
		label: 'Contact details',
		description: 'Email and contact links in the about section.'
	},
	{
		key: 'showSocialLinks',
		label: 'Social links',
		description: 'The list of external social profiles.'
	},
	{
		key: 'showAvailability',
		label: 'Availability status',
		description: 'The availability line shown in the hero and about page.'
	}
];
