<script lang="ts">
	import { resolve } from '$app/paths';

	interface Props {
		status: number;
		message?: string | undefined;
	}

	let { status, message }: Props = $props();
</script>

<main class="relative flex min-h-[70dvh] flex-col justify-center overflow-hidden py-16">
	<span
		class="pointer-events-none absolute -top-10 -left-2 -z-10 text-[clamp(10rem,38vw,32rem)] leading-none font-medium tracking-[-0.08em] text-paper/[0.04] select-none"
		aria-hidden="true"
	>
		{status}
	</span>

	<p class="font-mono text-[10px] tracking-[0.24em] text-muted uppercase">Error — {status}</p>
	<h1
		class="mt-5 max-w-3xl text-[clamp(2.75rem,9vw,7rem)] leading-[0.88] font-medium tracking-[-0.05em]"
	>
		{status === 404 ? 'This page slipped away.' : 'Something went wrong.'}
	</h1>
	{#if message}
		<p class="mt-6 max-w-md text-base leading-relaxed text-paper/70">{message}</p>
	{/if}

	<div class="mt-10 flex flex-wrap items-center gap-6">
		<a
			href={resolve('/')}
			class="group inline-flex items-center gap-2 border-b border-paper/30 pb-1 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors hover:border-paper"
		>
			Back to home
			<span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
				→
			</span>
		</a>
		<a
			href={resolve('/projects')}
			class="font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:text-paper"
		>
			View projects
		</a>
	</div>
</main>
