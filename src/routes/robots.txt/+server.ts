import { site } from '#lib/config';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const body = `# allow crawling everything by default
User-agent: *
Disallow:

Sitemap: ${new URL('/sitemap.xml', site.url).href}
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
};
