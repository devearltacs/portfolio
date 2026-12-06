import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Environment variables used by the web app.
 *
 * `PUBLIC_API_URL` is inlined at build time so the prerendered pages always
 * reflect the admin API they were built against.
 */
export const variables = defineEnvVars({
	PUBLIC_API_URL: {
		public: true,
		static: true,
		description:
			'Origin of the admin API used to load public content when the site is prerendered.',
		schema: (value) => {
			const trimmed = value?.trim();
			return trimmed ? trimmed.replace(/\/+$/, '') : undefined;
		}
	}
});
