<script lang="ts">
	import { resolve } from '$app/paths';
	import ProjectRow from '#lib/components/ProjectRow.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const site = $derived(data.site);
	const design = $derived(site.design);
	const nameParts = $derived(site.name.trim().split(/\s+/));
	const firstName = $derived(nameParts[0] ?? site.name);
	const restOfName = $derived(nameParts.slice(1).join(' ') || site.role);
	const year = new Date().getFullYear();

	const selected = $derived(
		(data.projects.some((project) => project.featured)
			? data.projects.filter((project) => project.featured)
			: data.projects
		).slice(0, 3)
	);

	const marqueeWords = $derived(
		data.projects.length
			? [...new Set(data.projects.slice(0, 4).map((project) => project.category))]
			: site.role.split(/\s+/).filter(Boolean)
	);
</script>

<Seo />

<div class="animate-rise">
	{#if design.showHero}
		<section class="flex min-h-[calc(100dvh_-_12rem)] flex-col justify-between gap-16 pb-8">
			<div class="flex items-start justify-between gap-6 border-b border-line pb-4">
				<p class="eyebrow">Introduction — 01</p>
				<p class="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
					Portfolio / {year}
				</p>
			</div>

			<div>
				<h1
					class="text-[clamp(3.25rem,12vw,11rem)] leading-[0.82] font-medium tracking-[-0.055em] text-balance"
				>
					<span class="block">{firstName}</span>
					<span class="block text-muted">{restOfName}</span>
				</h1>
			</div>

			<div class="grid gap-10 border-t border-line pt-6 md:grid-cols-[1fr_auto] md:items-end">
				<p class="max-w-xl text-base leading-relaxed text-paper/75 md:text-lg">
					{site.description}
				</p>
				<div
					class="flex flex-col gap-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase md:items-end md:text-right"
				>
					{#if site.location}
						<span>Based in {site.location}</span>
					{/if}
					{#if design.showAvailability && site.availability}
						<span>{site.availability}</span>
					{/if}
					{#if design.showAbout}
						<a
							href={resolve('/about')}
							class="mt-1 inline-flex items-center gap-2 text-paper transition-colors hover:text-muted"
						>
							Get in touch
							<span aria-hidden="true">↗</span>
						</a>
					{:else if design.showContact && site.email}
						<a
							href={`mailto:${site.email}`}
							class="mt-1 inline-flex items-center gap-2 text-paper transition-colors hover:text-muted"
						>
							Get in touch
							<span aria-hidden="true">↗</span>
						</a>
					{/if}
				</div>
			</div>
		</section>
	{/if}

	{#if design.showMarquee && marqueeWords.length}
		<div class="marquee overflow-hidden border-y border-line py-3" aria-hidden="true">
			<div class="marquee-track font-mono text-[10px] tracking-[0.28em] text-muted uppercase">
				{#each [0, 1] as copy (copy)}
					<span class="flex gap-8 pr-8">
						{#each marqueeWords as word (word)}
							<span>{word}</span>
							<span>·</span>
						{/each}
					</span>
				{/each}
			</div>
		</div>
	{/if}

	{#if design.showProjects}
		<section class="mt-24 md:mt-32">
			<div class="flex items-end justify-between gap-4 border-b border-line pb-4">
				<h2 class="eyebrow">Selected projects — {year}</h2>
				<a href={resolve('/projects')} class="link">All projects ↗</a>
			</div>
			{#if selected.length}
				<div>
					{#each selected as project (project.slug)}
						<ProjectRow {project} />
					{/each}
				</div>
			{:else}
				<p class="py-8 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
					No projects published yet.
				</p>
			{/if}
		</section>
	{/if}

	<section
		class="mt-24 grid gap-8 border-t border-line pt-8 md:mt-32 md:grid-cols-[1fr_auto] md:items-end"
	>
		<p
			class="max-w-2xl text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
		>
			{site.availability || 'Let’s make something considered.'}
		</p>
		{#if design.showAbout}
			<a
				href={resolve('/about')}
				class="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:text-paper"
			>
				About the studio
				<span
					class="transition-transform duration-300 group-hover:translate-x-1"
					aria-hidden="true"
				>
					→
				</span>
			</a>
		{:else if design.showProjects}
			<a
				href={resolve('/projects')}
				class="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:text-paper"
			>
				See the work
				<span
					class="transition-transform duration-300 group-hover:translate-x-1"
					aria-hidden="true"
				>
					→
				</span>
			</a>
		{/if}
	</section>
</div>
