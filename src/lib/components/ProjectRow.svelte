<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '#lib/data/projects';

	interface Props {
		project: Project;
		index: number;
	}

	let { project, index }: Props = $props();
</script>

<a
	href={resolve('/projects/[slug]', { slug: project.slug })}
	class="group -mx-3 grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-b border-line px-3 py-5 transition-colors duration-300 hover:bg-paper hover:text-ink md:py-6"
>
	<span class="font-mono text-[10px] text-muted transition-colors group-hover:text-ink/50">
		{String(index + 1).padStart(2, '0')}
	</span>
	<span class="text-[clamp(1.5rem,3.6vw,3rem)] leading-none font-medium tracking-[-0.035em]">
		{project.title}
	</span>
	<span
		class="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition-colors group-hover:text-ink/60"
	>
		<span class="hidden sm:inline">{project.category}</span>
		<span
			class="text-base transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
			aria-hidden="true"
		>
			↗
		</span>
	</span>
</a>
