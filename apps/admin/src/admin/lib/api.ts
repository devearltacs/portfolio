import { hc } from 'hono/client';
import type { AppType } from '../../server/app';
import type { ApiErrorBody } from '$shared/types';

const client = hc<AppType>('', {
	init: {
		credentials: 'include'
	}
});

// The server mounts every route under `/api`, so expose that subtree as the
// typed client. Using an empty base keeps requests same-origin in both the
// Vite dev proxy and the production build.
export const api = client.api;

export async function errorMessage(response: Response): Promise<string> {
	try {
		const body = (await response.json()) as Partial<ApiErrorBody>;
		const message = body.error?.message;
		const issue = body.error?.issues?.[0]?.message;

		if (message && issue) return `${message} ${issue}`;
		if (message) return message;
	} catch {
		// Fall through to a generic message.
	}

	if (response.status === 401) return 'Your session has expired. Please sign in again.';
	if (response.status === 403) return 'This request was blocked. Reload the page and try again.';
	if (response.status === 429) return 'Too many attempts. Wait a few minutes and try again.';
	return `Request failed (${response.status}).`;
}
