import type { LayoutLoad } from './$types';
import { loadSiteContent } from '#lib/content';

// The portfolio is fully static: every route is prerendered at build time.
// Pages that cannot be prerendered (e.g. dynamic params) must opt out explicitly.
export const prerender = true;

export const load: LayoutLoad = async ({ fetch }) => {
	const { settings, projects } = await loadSiteContent(fetch);

	return {
		site: settings,
		projects
	};
};
