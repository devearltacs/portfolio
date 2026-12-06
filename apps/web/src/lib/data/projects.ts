import type { ProjectDto } from '@portfolio/content';

export type { CoverPattern, ProjectDto } from '@portfolio/content';

const timestamp = '2026-01-01T00:00:00.000Z';

// Bundled fallback used only when the admin API is unreachable or the admin
// has not been initialized yet. Live content comes from `#lib/content`.
export const fallbackProjects: ProjectDto[] = [
	{
		id: 'fallback-monolith',
		slug: 'monolith',
		index: '01',
		title: 'Monolith',
		year: '2026',
		category: 'Identity / Web',
		summary:
			'A monolithic identity and digital home for an architecture practice working at the edge of concrete and light.',
		role: 'Design & Development',
		client: 'Monolith Studio',
		duration: '12 weeks',
		services: ['Brand system', 'Art direction', 'Web development'],
		pattern: 'stack',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed lorem tincidunt aliquam. Nulla facilisi. Curabitur non risus at libero fermentum faucibus.',
			'The system is built from a single typographic grid. Every surface — from the wordmark to the smallest caption — repeats the same proportions, creating a language that feels inevitable rather than decorated.',
			'Vivamus lacinia odio vitae vestibulum vestibulum. Sed posuere consectetur est at lobortis. Donec ullamcorper nulla non metus auctor fringilla.'
		],
		url: '',
		repository: '',
		published: true,
		featured: true,
		sortOrder: 1,
		createdAt: timestamp,
		updatedAt: timestamp
	},
	{
		id: 'fallback-afterdark',
		slug: 'afterdark',
		index: '02',
		title: 'Afterdark',
		year: '2025',
		category: 'Product / Editorial',
		summary:
			'An after-hours publishing platform for independent writers who prefer the quiet part of the internet.',
		role: 'Product Design',
		client: 'Afterdark',
		duration: '16 weeks',
		services: ['Product design', 'Design system', 'Front-end'],
		pattern: 'orbit',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Aenean lacinia bibendum nulla sed consectetur.',
			'The reading experience was treated as the product. Navigation recedes, type does the work, and the interface stays out of the way of the sentence.',
			'Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.'
		],
		url: '',
		repository: '',
		published: true,
		featured: true,
		sortOrder: 2,
		createdAt: timestamp,
		updatedAt: timestamp
	},
	{
		id: 'fallback-signal',
		slug: 'signal',
		index: '03',
		title: 'Signal',
		year: '2025',
		category: 'Archive / Interface',
		summary:
			'A real-time archive for a sound research collective, turning field recordings into a browsable visual score.',
		role: 'Creative Development',
		client: 'Signal Collective',
		duration: '8 weeks',
		services: ['Interface design', 'Data visualization', 'WebGL'],
		pattern: 'wave',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec sed odio dui. Nulla vitae elit libero, a pharetra augue. Nullam id dolor id nibh ultricies vehicula ut id elit.',
			'Recordings are mapped to a monochrome waveform that behaves like an index. Hovering a segment reveals its metadata without interrupting the composition.',
			'Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras justo odio, dapibus ac facilisis in, egestas eget quam.'
		],
		url: '',
		repository: '',
		published: true,
		featured: true,
		sortOrder: 3,
		createdAt: timestamp,
		updatedAt: timestamp
	},
	{
		id: 'fallback-formwork',
		slug: 'formwork',
		index: '04',
		title: 'Formwork',
		year: '2024',
		category: 'Design System',
		summary:
			'A modular design system built from a single typographic grid, shipped as tokens, components and documentation.',
		role: 'Systems Design',
		client: 'Formwork',
		duration: '20 weeks',
		services: ['Design tokens', 'Component library', 'Documentation'],
		pattern: 'grid',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Cras mattis consectetur purus sit amet fermentum.',
			'Instead of adding rules, the system removes decisions. A small set of spatial and typographic primitives covers every screen the product needs today and the ones it will need next year.',
			'Donec id elit non mi porta gravida at eget metus. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus.'
		],
		url: '',
		repository: '',
		published: true,
		featured: false,
		sortOrder: 4,
		createdAt: timestamp,
		updatedAt: timestamp
	},
	{
		id: 'fallback-lowtide',
		slug: 'lowtide',
		index: '05',
		title: 'Lowtide',
		year: '2024',
		category: 'E-commerce',
		summary:
			'A quiet commerce experience for a coastal ceramics studio, built around slow looking and fewer clicks.',
		role: 'Design & Build',
		client: 'Lowtide Ceramics',
		duration: '10 weeks',
		services: ['Art direction', 'Commerce', 'Photography'],
		pattern: 'dots',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper. Sed posuere consectetur est at lobortis.',
			'Product pages read like catalogue spreads: one object, one image, one paragraph. The checkout is short enough to keep the feeling intact.',
			'Curabitur blandit tempus porttitor. Nullam quis risus eget urna mollis ornare vel eu leo. Maecenas sed diam eget risus varius blandit sit amet non magna.'
		],
		url: '',
		repository: '',
		published: true,
		featured: false,
		sortOrder: 5,
		createdAt: timestamp,
		updatedAt: timestamp
	},
	{
		id: 'fallback-papertrail',
		slug: 'papertrail',
		index: '06',
		title: 'Papertrail',
		year: '2023',
		category: 'Editorial / Archive',
		summary:
			'An editorial archive that turns process notes, sketches and dead ends into a public record.',
		role: 'Design & Development',
		client: 'Papertrail',
		duration: '6 weeks',
		services: ['Editorial design', 'CMS', 'Web development'],
		pattern: 'type',
		body: [
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum.',
			'The archive is intentionally incomplete. Gaps between entries are treated as part of the story, and chronology is allowed to bend.',
			'Nullam id dolor id nibh ultricies vehicula ut id elit. Cras justo odio, dapibus ac facilisis in, egestas eget quam. Donec ullamcorper nulla non metus auctor fringilla.'
		],
		url: '',
		repository: '',
		published: true,
		featured: false,
		sortOrder: 6,
		createdAt: timestamp,
		updatedAt: timestamp
	}
];
