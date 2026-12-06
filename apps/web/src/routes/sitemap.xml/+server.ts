import { loadSiteContent } from '#lib/content';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = async ({ fetch }) => {
	const { settings, projects } = await loadSiteContent(fetch);
	const baseUrl = settings.siteUrl || 'https://example.com';

	const paths = [
		'/',
		...(settings.design.showProjects
			? ['/projects', ...projects.map((p) => `/projects/${p.slug}`)]
			: []),
		...(settings.design.showAbout ? ['/about'] : [])
	];

	const urls = paths
		.map((path) => `\t<url><loc>${new URL(path, baseUrl).href}</loc></url>`)
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' }
	});
};
