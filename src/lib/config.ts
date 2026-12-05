// Central site metadata. Update `name`, `role`, `url`, `email` and the socials
// before deploying. `url` must be the production origin (no trailing slash) so
// canonical, sitemap and Open Graph links resolve to absolute URLs.
export const site = {
	name: 'Your Name',
	role: 'Designer & Developer',
	description:
		'Lorem ipsum dolor sit amet, consectetur adipiscing elit. A monochrome portfolio built with SvelteKit and Tailwind CSS.',
	url: 'https://example.com',
	email: 'hello@example.com',
	location: 'Remote / Worldwide',
	availability: 'Open for select projects — 2026',
	socials: [
		{ label: 'GitHub', href: 'https://github.com' },
		{ label: 'LinkedIn', href: 'https://linkedin.com' },
		{ label: 'Instagram', href: 'https://instagram.com' }
	]
} as const;

export type Site = typeof site;
