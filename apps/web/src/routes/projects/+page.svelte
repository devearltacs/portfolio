<script lang="ts">
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const site = $derived(data.site);
	const design = $derived(site.design);
</script>

<Seo
	title="Projects"
	description={`${data.projects.length} selected works across identity, product and interface.`}
/>

<div class="animate-rise">
	<header class="border-b border-line pb-6">
		<p class="eyebrow">Index — 02</p>
		<div class="mt-6 flex flex-wrap items-end justify-between gap-6">
			<h1 class="text-[clamp(3.25rem,12vw,10rem)] leading-[0.82] font-medium tracking-[-0.055em]">
				Projects
			</h1>
			<p class="max-w-sm text-sm leading-relaxed text-muted">
				A selection of identity, product and interface work. {data.projects.length} selected works across
				design, development and systems.
			</p>
		</div>
	</header>

	{#if design.showProjects}
		{#if data.projects.length}
			<div class="mt-12 grid gap-x-6 gap-y-14 md:mt-16 md:grid-cols-2 md:gap-y-16">
				{#each data.projects as project, i (project.slug)}
					<div class={i % 2 === 1 ? 'md:mt-24' : ''}>
						<ProjectCard {project} />
					</div>
				{/each}
			</div>
		{:else}
			<p class="mt-12 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
				No projects have been published yet.
			</p>
		{/if}
	{:else}
		<p class="mt-12 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
			Projects are currently hidden.
		</p>
	{/if}
</div>
