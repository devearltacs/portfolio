<script lang="ts">
	import '@fontsource-variable/space-grotesk';
	import '@fontsource-variable/jetbrains-mono';
	import './layout.css';

	import { resolve } from '$app/paths';
	import Mark from '#lib/components/Mark.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const site = $derived(data.site);
	const design = $derived(site.design);
	const year = new Date().getFullYear();
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
</svelte:head>

<a href="#main" class="skip-link">Skip to content</a>
<div class="grain" aria-hidden="true"></div>

<header class="fixed top-5 left-5 z-50 md:top-8 md:left-8">
	<a href={resolve('/')} aria-label={`${site.name} — home`} class="group inline-flex flex-col">
		<span class="flex items-center gap-2">
			<Mark class="size-4 text-paper transition-transform duration-500 group-hover:rotate-90" />
			<span class="text-sm font-semibold tracking-[-0.02em] uppercase">{site.name}</span>
		</span>
		<span class="mt-1 hidden font-mono text-[8px] tracking-[0.22em] text-muted uppercase sm:block">
			{site.role}
		</span>
	</a>
</header>

<Nav />

<div
	class="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col px-5 pt-24 pb-8 md:px-10 md:pt-28 md:pr-44"
>
	<main id="main" class="flex-1">
		{@render children()}
	</main>

	<footer
		class="mt-24 flex flex-col gap-4 border-t border-line pt-5 font-mono text-[9px] tracking-[0.2em] text-muted uppercase md:flex-row md:items-center md:justify-between"
	>
		<span>© {year} {site.name} — All rights reserved</span>
		<div class="flex flex-wrap gap-x-5 gap-y-2">
			{#if design.showSocialLinks}
				{#each site.socials as social (social.label)}
					<a
						href={social.url}
						target="_blank"
						rel="external noreferrer"
						class="transition-colors hover:text-paper"
					>
						{social.label} ↗
					</a>
				{/each}
			{/if}
			{#if design.showContact && site.email}
				<a href={`mailto:${site.email}`} class="transition-colors hover:text-paper">Email ↗</a>
			{/if}
		</div>
	</footer>
</div>
