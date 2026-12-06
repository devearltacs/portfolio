<script lang="ts">
	import { resolve } from '$app/paths';
	import ProjectCover from '#lib/components/ProjectCover.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const project = $derived(data.project);
	const next = $derived(data.next);
	const total = $derived(data.projects.length);
	const meta = $derived([
		{ label: 'Client', value: project.client },
		{ label: 'Role', value: project.role },
		{ label: 'Year', value: project.year },
		{ label: 'Duration', value: project.duration }
	]);
</script>

<Seo title={project.title} description={project.summary} type="article" />

<article class="animate-rise">
	<div
		class="flex items-center justify-between gap-4 border-b border-line pb-4 font-mono text-[10px] tracking-[0.2em] uppercase"
	>
		<a href={resolve('/projects')} class="text-muted transition-colors hover:text-paper">← Index</a>
		<span class="text-muted">{project.index} / {String(total).padStart(2, '0')}</span>
	</div>

	<header class="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
		<div>
			<p class="eyebrow">{project.category} — {project.year}</p>
			<h1 class="mt-5 text-[clamp(3rem,10vw,9rem)] leading-[0.82] font-medium tracking-[-0.055em]">
				{project.title}
			</h1>
		</div>
		<p class="max-w-sm text-sm leading-relaxed text-balance text-muted md:text-right">
			{project.summary}
		</p>
	</header>

	<div class="mt-10 aspect-[16/9] overflow-hidden border border-line">
		<ProjectCover pattern={project.pattern} title={project.title} />
	</div>

	<dl class="mt-10 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
		{#each meta as item (item.label)}
			<div class="bg-ink p-4 md:p-5">
				<dt class="font-mono text-[8px] tracking-[0.22em] text-muted uppercase">{item.label}</dt>
				<dd class="mt-2 text-sm">{item.value || '—'}</dd>
			</div>
		{/each}
	</dl>

	{#if project.services.length}
		<div class="mt-6 flex flex-wrap gap-2">
			{#each project.services as service (service)}
				<span
					class="border border-line px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-muted uppercase"
				>
					{service}
				</span>
			{/each}
		</div>
	{/if}

	{#if project.body.length}
		<div class="mt-16 grid gap-10 md:mt-24 md:grid-cols-[12rem_1fr]">
			<p class="eyebrow">Overview</p>
			<div class="max-w-2xl space-y-5 text-base leading-relaxed text-paper/75">
				{#each project.body as paragraph, i (i)}
					<p>{paragraph}</p>
				{/each}
			</div>
		</div>
	{/if}

	<a
		href={resolve('/projects/[slug]', { slug: next.slug })}
		class="group mt-24 block border-t border-line pt-6 md:mt-32"
	>
		<span class="eyebrow">Next project — {next.category}</span>
		<div class="mt-5 flex items-end justify-between gap-4">
			<h2 class="text-[clamp(2.5rem,8vw,7rem)] leading-[0.82] font-medium tracking-[-0.05em]">
				{next.title}
			</h2>
			<span
				class="pb-2 text-[clamp(2rem,5vw,4rem)] transition-transform duration-500 group-hover:translate-x-2"
				aria-hidden="true"
			>
				→
			</span>
		</div>
	</a>
</article>
