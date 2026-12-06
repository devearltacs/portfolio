<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const allItems = [
		{ href: '/', label: 'Home', index: '01', toggle: null },
		{ href: '/projects', label: 'Projects', index: '02', toggle: 'showProjects' },
		{ href: '/about', label: 'About', index: '03', toggle: 'showAbout' }
	] as const;

	const design = $derived(page.data.site?.design);
	const items = $derived(
		allItems.filter((item) => (item.toggle ? design?.[item.toggle] !== false : true))
	);
	const path = $derived(page.url.pathname);

	function isActive(href: string): boolean {
		if (href === '/') return path === '/';
		return path === href || path.startsWith(`${href}/`);
	}
</script>

<nav
	aria-label="Primary"
	class="fixed top-5 right-5 z-50 md:top-1/2 md:right-8 md:-translate-y-1/2"
>
	<ul class="flex items-center gap-4 md:flex-col md:items-end md:gap-5">
		{#each items as item (item.href)}
			{@const active = isActive(item.href)}
			<li>
				<a
					href={resolve(item.href)}
					aria-current={active ? 'page' : undefined}
					class="group flex items-baseline gap-2 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors hover:text-paper md:gap-3"
					class:text-paper={active}
					class:text-muted={!active}
				>
					<span class="hidden text-[8px] opacity-50 sm:inline">{item.index}</span>
					<span class="relative">
						{item.label}
						<span
							class="absolute -bottom-1 left-0 h-px bg-current transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] {active
								? 'w-full'
								: 'w-0 group-hover:w-full'}"
						></span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>
