import { building, dev } from '$app/env';
import { PUBLIC_API_URL } from '$app/env/public';
import { fetchPublicSite, type ProjectDto, type SettingsDto } from '@portfolio/content';
import { fallbackSite } from './config';
import { fallbackProjects } from './data/projects';

export interface SiteContent {
	settings: SettingsDto;
	projects: ProjectDto[];
}

export const fallbackContent: SiteContent = {
	settings: fallbackSite,
	projects: fallbackProjects
};

/**
 * Origin of the admin API.
 *
 * In development we default to the local admin server. For a production build
 * `PUBLIC_API_URL` must be set explicitly; otherwise the bundled fallback is
 * used and the site is fully static.
 */
export function apiBaseUrl(): string | null {
	if (PUBLIC_API_URL) return PUBLIC_API_URL;
	return dev ? 'http://localhost:3000' : null;
}

/**
 * Load the public site payload from the admin API, falling back to the bundled
 * content when the API is unreachable or setup has not been completed.
 *
 * During prerendering the result is cached for the whole build, so every route
 * is generated from a single consistent snapshot.
 */
export async function loadSiteContent(fetchImpl: typeof fetch = fetch): Promise<SiteContent> {
	if (building) {
		buildCache ??= loadSiteContentUncached(fetchImpl);
		return buildCache;
	}

	return loadSiteContentUncached(fetchImpl);
}

let buildCache: Promise<SiteContent> | undefined;

async function loadSiteContentUncached(fetchImpl: typeof fetch): Promise<SiteContent> {
	const baseUrl = apiBaseUrl();
	if (!baseUrl) return fallbackContent;

	try {
		const payload = await fetchPublicSite({ baseUrl, fetch: fetchImpl });

		if (!payload.initialized) {
			console.warn('[web] Admin setup is incomplete; using bundled content.');
			return fallbackContent;
		}

		return { settings: payload.settings, projects: payload.projects };
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.warn(`[web] Using bundled content: ${message}`);
		return fallbackContent;
	}
}
