<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { UserDto } from '$shared/types';
	import { logout } from '../lib/auth.svelte';
	import { initials } from '../lib/format';
	import { handleLink, navigate, router } from '../lib/router.svelte';

	let { user, children }: { user: UserDto | null; children: Snippet } = $props();

	const navItems = [
		{ href: '/', label: 'Overview' },
		{ href: '/settings', label: 'Settings' },
		{ href: '/projects', label: 'Projects' },
		{ href: '/account', label: 'Account' }
	];

	function isActive(href: string): boolean {
		if (href === '/') return router.path === '/';
		return router.path === href || router.path.startsWith(`${href}/`);
	}

	function navClass(href: string): string {
		return isActive(href)
			? 'bg-neutral-900 text-white'
			: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900';
	}

	async function signOut(): Promise<void> {
		await logout();
		navigate('/');
	}
</script>

<div class="min-h-screen bg-neutral-100 lg:flex">
	<aside
		class="border-b border-neutral-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0"
	>
		<div class="flex items-center justify-between px-4 py-4 lg:px-5 lg:py-6">
			<a
				href="/"
				onclick={(event) => handleLink(event, '/')}
				class="flex items-center gap-2.5"
				aria-label="Admin home"
			>
				<span
					class="flex size-8 items-center justify-center rounded-lg bg-neutral-900 font-mono text-sm font-semibold text-white"
				>
					P
				</span>
				<span class="text-sm font-semibold tracking-tight">Admin</span>
			</a>
		</div>

		<nav class="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0" aria-label="Main">
			{#each navItems as item}
				<a
					href={item.href}
					onclick={(event) => handleLink(event, item.href)}
					aria-current={isActive(item.href) ? 'page' : undefined}
					class="flex shrink-0 items-center rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition {navClass(
						item.href
					)}"
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<div class="mt-auto hidden border-t border-neutral-200 p-4 lg:block">
			{#if user}
				<div class="mb-3 flex items-center gap-3">
					<span
						class="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-200 font-mono text-xs font-semibold text-neutral-700"
					>
						{initials(user.name)}
					</span>
					<div class="min-w-0">
						<p class="truncate text-sm font-medium text-neutral-900">{user.name}</p>
						<p class="truncate text-xs text-neutral-500">{user.email}</p>
					</div>
				</div>
			{/if}
			<button class="btn btn-secondary btn-sm w-full" type="button" onclick={signOut}>
				Sign out
			</button>
		</div>
	</aside>

	<div class="flex min-w-0 flex-1 flex-col">
		<header
			class="flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 lg:hidden"
		>
			<span class="text-xs text-neutral-500">{user?.email ?? 'Signed in'}</span>
			<button class="btn btn-secondary btn-sm" type="button" onclick={signOut}>Sign out</button>
		</header>

		<main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
			{@render children()}
		</main>

		<footer
			class="px-4 pb-6 text-center font-mono text-[10px] tracking-[0.16em] text-neutral-400 uppercase"
		>
			Admin
		</footer>
	</div>
</div>
