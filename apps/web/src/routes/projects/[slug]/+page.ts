import { error } from '@sveltejs/kit';
import { loadSiteContent } from '#lib/content';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = async () => {
	const { projects } = await loadSiteContent();
	return projects.map((project) => ({ slug: project.slug }));
};

export const load: PageLoad = async ({ params, parent }) => {
	const { projects } = await parent();
	const index = projects.findIndex((project) => project.slug === params.slug);

	if (index === -1) error(404, 'Project not found');

	const project = projects[index]!;
	const next = projects[(index + 1) % projects.length] ?? project;

	return { project, next };
};
