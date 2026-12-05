<script lang="ts">
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { projects } from '#lib/data/projects';
</script>

<Seo
	title="Projects"
	description="A selection of identity, product and interface work. Lorem ipsum dolor sit amet, consectetur adipiscing elit."
/>

<div class="animate-rise">
	<header class="border-b border-line pb-6">
		<p class="eyebrow">Index — 02</p>
		<div class="mt-6 flex flex-wrap items-end justify-between gap-6">
			<h1 class="text-[clamp(3.25rem,12vw,10rem)] leading-[0.82] font-medium tracking-[-0.055em]">
				Projects
			</h1>
			<p class="max-w-sm text-sm leading-relaxed text-muted">
				Lorem ipsum dolor sit amet, consectetur adipiscing elit. {projects.length} selected works across
				identity, product and interface.
			</p>
		</div>
	</header>

	<div class="mt-12 grid gap-x-6 gap-y-14 md:mt-16 md:grid-cols-2 md:gap-y-16">
		{#each projects as project, i (project.slug)}
			<div class={i % 2 === 1 ? 'md:mt-24' : ''}>
				<ProjectCard {project} index={i} />
			</div>
		{/each}
	</div>
</div>
