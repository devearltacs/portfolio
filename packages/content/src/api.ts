import type { PublicSitePayload, SettingsDto } from './types.js';

export interface FetchPublicSiteOptions {
	/** Origin of the admin API, e.g. `http://localhost:3000`. */
	baseUrl: string;
	fetch?: typeof fetch;
}

function joinUrl(baseUrl: string, path: string): string {
	return `${baseUrl.replace(/\/+$/, '')}${path}`;
}

/**
 * Fetch the complete public site payload from the admin API.
 *
 * This is used by the web app when it is prerendered. Callers are responsible
 * for falling back to bundled content if the request fails.
 */
export async function fetchPublicSite({
	baseUrl,
	fetch: fetchImpl = fetch
}: FetchPublicSiteOptions): Promise<PublicSitePayload> {
	const response = await fetchImpl(joinUrl(baseUrl, '/api/public/site'), {
		headers: { accept: 'application/json' }
	});

	if (!response.ok) {
		throw new Error(`Public site request failed (${response.status} ${response.statusText}).`);
	}

	return (await response.json()) as PublicSitePayload;
}

export interface FetchPublicSettingsOptions {
	baseUrl: string;
	fetch?: typeof fetch;
}

export async function fetchPublicSettings({
	baseUrl,
	fetch: fetchImpl = fetch
}: FetchPublicSettingsOptions): Promise<SettingsDto> {
	const response = await fetchImpl(joinUrl(baseUrl, '/api/public/settings'), {
		headers: { accept: 'application/json' }
	});

	if (!response.ok) {
		throw new Error(`Public settings request failed (${response.status} ${response.statusText}).`);
	}

	return (await response.json()) as SettingsDto;
}
