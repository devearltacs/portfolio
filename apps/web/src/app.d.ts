import type { ProjectDto, SettingsDto } from '@portfolio/content';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageState {}
		// interface Platform {}

		/** Data returned by the root layout load. */
		interface PageData {
			site: SettingsDto;
			projects: ProjectDto[];
		}
	}
}

export {};
