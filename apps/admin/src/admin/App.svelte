<script lang="ts">
	import { onMount } from 'svelte';
	import Shell from './components/Shell.svelte';
	import Spinner from './components/Spinner.svelte';
	import { auth, initializeAuth } from './lib/auth.svelte';
	import { handleLink, router } from './lib/router.svelte';
	import AccountPage from './pages/AccountPage.svelte';
	import LoginPage from './pages/LoginPage.svelte';
	import OverviewPage from './pages/OverviewPage.svelte';
	import ProjectEditorPage from './pages/ProjectEditorPage.svelte';
	import ProjectsPage from './pages/ProjectsPage.svelte';
	import SettingsPage from './pages/SettingsPage.svelte';
	import SetupPage from './pages/SetupPage.svelte';

	type Route =
		| { name: 'overview' }
		| { name: 'settings' }
		| { name: 'projects' }
		| { name: 'project-new' }
		| { name: 'project-edit'; id: string }
		| { name: 'account' }
		| { name: 'not-found' };

	function parseRoute(path: string): Route {
		const clean = path.replace(/\/+$/, '') || '/';

		if (clean === '/') return { name: 'overview' };
		if (clean === '/settings') return { name: 'settings' };
		if (clean === '/projects') return { name: 'projects' };
		if (clean === '/projects/new') return { name: 'project-new' };
		if (clean === '/account') return { name: 'account' };

		const match = /^\/projects\/([^/]+)$/.exec(clean);
		if (match?.[1]) return { name: 'project-edit', id: match[1] };

		return { name: 'not-found' };
	}

	const route = $derived(parseRoute(router.path));

	onMount(() => {
		void initializeAuth();
	});
</script>

{#if auth.status === 'loading'}
	<div class="flex min-h-screen items-center justify-center bg-neutral-100">
		<Spinner label="Starting admin…" />
	</div>
{:else if auth.status === 'setup'}
	<SetupPage />
{:else if auth.status === 'anonymous'}
	<LoginPage />
{:else}
	<Shell user={auth.user}>
		{#if route.name === 'overview'}
			<OverviewPage />
		{:else if route.name === 'settings'}
			<SettingsPage />
		{:else if route.name === 'projects'}
			<ProjectsPage />
		{:else if route.name === 'project-new'}
			<ProjectEditorPage />
		{:else if route.name === 'project-edit'}
			{#key route.id}
				<ProjectEditorPage id={route.id} />
			{/key}
		{:else if route.name === 'account'}
			<AccountPage />
		{:else}
			<div class="mx-auto max-w-md py-16 text-center">
				<p class="eyebrow">404</p>
				<h1 class="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
				<p class="mt-2 text-sm text-neutral-500">That page does not exist in the dashboard.</p>
				<a class="btn btn-secondary mt-6" href="/" onclick={(event) => handleLink(event, '/')}>
					Back to overview
				</a>
			</div>
		{/if}
	</Shell>
{/if}
