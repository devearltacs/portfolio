import { loadSiteContent } from '#lib/content';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = async ({ fetch }) => {
	const { settings } = await loadSiteContent(fetch);
	const baseUrl = settings.siteUrl || 'https://example.com';

	const body = `# allow crawling everything by default
User-agent: *
Disallow:

Sitemap: ${new URL('/sitemap.xml', baseUrl).href}
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
};
