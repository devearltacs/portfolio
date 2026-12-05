<script lang="ts">
	import { resolve } from '$app/paths';
	import ProjectRow from '#lib/components/ProjectRow.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { site } from '#lib/config';
	import { projects } from '#lib/data/projects';

	const selected = projects.slice(0, 3);
	const marqueeWords = [
		'Lorem ipsum',
		'Dolor sit amet',
		'Consectetur',
		'Adipiscing elit',
		'Integer vitae',
		'Justo sed lorem'
	];
</script>

<Seo />

<div class="animate-rise">
	<section class="flex min-h-[calc(100dvh_-_12rem)] flex-col justify-between gap-16 pb-8">
		<div class="flex items-start justify-between gap-6 border-b border-line pb-4">
			<p class="eyebrow">Introduction — 01</p>
			<p class="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">Portfolio / 2026</p>
		</div>

		<div>
			<h1
				class="text-[clamp(3.25rem,12vw,11rem)] leading-[0.82] font-medium tracking-[-0.055em] text-balance"
			>
				<span class="block">Lorem ipsum</span>
				<span class="block text-muted">dolor sit amet.</span>
			</h1>
		</div>

		<div class="grid gap-10 border-t border-line pt-6 md:grid-cols-[1fr_auto] md:items-end">
			<p class="max-w-xl text-base leading-relaxed text-paper/75 md:text-lg">
				Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed lorem
				tincidunt aliquam. Nulla facilisi. Curabitur non risus at libero fermentum faucibus, vivamus
				lacinia odio vitae vestibulum.
			</p>
			<div
				class="flex flex-col gap-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase md:items-end md:text-right"
			>
				<span>Based in {site.location}</span>
				<span>{site.availability}</span>
				<a
					href={resolve('/about')}
					class="mt-1 inline-flex items-center gap-2 text-paper transition-colors hover:text-muted"
				>
					Get in touch
					<span aria-hidden="true">↗</span>
				</a>
			</div>
		</div>
	</section>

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

	<section class="mt-24 md:mt-32">
		<div class="flex items-end justify-between gap-4 border-b border-line pb-4">
			<h2 class="eyebrow">Selected projects — 2026</h2>
			<a href={resolve('/projects')} class="link">All projects ↗</a>
		</div>
		<div>
			{#each selected as project, i (project.slug)}
				<ProjectRow {project} index={i} />
			{/each}
		</div>
	</section>

	<section
		class="mt-24 grid gap-8 border-t border-line pt-8 md:mt-32 md:grid-cols-[1fr_auto] md:items-end"
	>
		<p
			class="max-w-2xl text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
		>
			Lorem ipsum dolor sit amet, consectetur adipiscing elit.
		</p>
		<a
			href={resolve('/about')}
			class="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:text-paper"
		>
			About the studio
			<span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
				→
			</span>
		</a>
	</section>
</div>
