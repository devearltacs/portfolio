<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '#lib/data/projects';
	import ProjectCover from './ProjectCover.svelte';

	interface Props {
		project: Project;
		index: number;
	}

	let { project, index }: Props = $props();
</script>

<a href={resolve('/projects/[slug]', { slug: project.slug })} class="group block">
	<div class="relative aspect-[4/3] overflow-hidden border border-line">
		<ProjectCover pattern={project.pattern} title={project.title} />
	</div>

	<div class="mt-4 flex items-baseline justify-between gap-4 border-b border-line pb-3">
		<div class="flex items-baseline gap-3">
			<span class="font-mono text-[10px] text-muted">{String(index + 1).padStart(2, '0')}</span>
			<h2 class="text-2xl font-medium tracking-[-0.03em] md:text-3xl">{project.title}</h2>
		</div>
		<span class="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">{project.year}</span>
	</div>

	<div
		class="mt-2 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
	>
		<span>{project.category}</span>
		<span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
			↗
		</span>
	</div>
</a>
