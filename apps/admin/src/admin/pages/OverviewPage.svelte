<script lang="ts">
	import { onMount } from 'svelte';
	import { DESIGN_TOGGLES } from '$shared/constants';
	import type { ProjectDto, SettingsDto } from '$shared/types';
	import Notice from '../components/Notice.svelte';
	import Spinner from '../components/Spinner.svelte';
	import { api, errorMessage } from '../lib/api';
	import { expireSession } from '../lib/auth.svelte';
	import { formatDate } from '../lib/format';
	import { handleLink } from '../lib/router.svelte';

	let loading = $state(true);
	let error = $state<string | null>(null);
	let settings = $state<SettingsDto | null>(null);
	let projects = $state<ProjectDto[]>([]);

	const published = $derived(projects.filter((project) => project.published));
	const drafts = $derived(projects.filter((project) => !project.published));
	const featured = $derived(published.filter((project) => project.featured));
	const enabledSections = $derived(
		DESIGN_TOGGLES.filter((toggle) => settings?.design[toggle.key] === true).length
	);

	const checklist = $derived(
		settings
			? [
					{ label: 'Site URL added', done: settings.siteUrl !== '' },
					{ label: 'Availability added', done: settings.availability !== '' },
					{ label: 'Social links added', done: settings.socials.length > 0 },
					{
						label: 'At least one published project',
						done: projects.some((project) => project.published)
					}
				]
			: []
	);
	const completed = $derived(checklist.filter((item) => item.done).length);

	const recent = $derived(
		[...projects]
			.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
			.slice(0, 4)
	);

	onMount(() => {
		void load();
	});

	async function load(): Promise<void> {
		loading = true;
		error = null;

		try {
			const [settingsResponse, projectsResponse] = await Promise.all([
				api.settings.$get(),
				api.projects.$get()
			]);

			if (settingsResponse.status === 401 || projectsResponse.status === 401) {
				expireSession();
				return;
			}

			if (!settingsResponse.ok) {
				error = await errorMessage(settingsResponse);
				return;
			}

			if (!projectsResponse.ok) {
				error = await errorMessage(projectsResponse);
				return;
			}

			settings = (await settingsResponse.json()) as SettingsDto;
			const body = (await projectsResponse.json()) as { projects: ProjectDto[] };
			projects = body.projects;
		} catch {
			error = 'Unable to load the dashboard. Is the API running?';
		} finally {
			loading = false;
		}
	}
</script>

<header class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="eyebrow">Dashboard</p>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">
			{settings ? `Hello, ${settings.name.split(' ')[0]}.` : 'Overview'}
		</h1>
		<p class="mt-1.5 text-sm text-neutral-500">A quick look at your portfolio content.</p>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		{#if settings?.siteUrl}
			<a
				class="btn btn-secondary"
				href={settings.siteUrl}
				target="_blank"
				rel="noreferrer noopener"
			>
				View site
			</a>
		{/if}
		<a
			class="btn btn-primary"
			href="/projects/new"
			onclick={(event) => handleLink(event, '/projects/new')}
		>
			New project
		</a>
	</div>
</header>

{#if loading}
	<div class="mt-10 flex justify-center py-12">
		<Spinner label="Loading dashboard…" />
	</div>
{:else if error}
	<div class="mt-8 space-y-4">
		<Notice message={error} />
		<button class="btn btn-secondary" type="button" onclick={() => void load()}>Try again</button>
	</div>
{:else if settings}
	<section class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Content summary">
		<div class="card p-4">
			<p class="eyebrow">Published</p>
			<p class="mt-2 text-3xl font-semibold tracking-tight">{published.length}</p>
		</div>
		<div class="card p-4">
			<p class="eyebrow">Drafts</p>
			<p class="mt-2 text-3xl font-semibold tracking-tight">{drafts.length}</p>
		</div>
		<div class="card p-4">
			<p class="eyebrow">Featured</p>
			<p class="mt-2 text-3xl font-semibold tracking-tight">{featured.length}</p>
		</div>
		<div class="card p-4">
			<p class="eyebrow">Sections on</p>
			<p class="mt-2 text-3xl font-semibold tracking-tight">{enabledSections}</p>
		</div>
	</section>

	<div class="mt-6 grid gap-6 lg:grid-cols-5">
		<section class="card lg:col-span-3" aria-labelledby="recent-projects">
			<div class="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
				<h2 id="recent-projects" class="text-sm font-semibold tracking-tight">Recent projects</h2>
				<a
					class="text-xs font-medium text-neutral-500 hover:text-neutral-900"
					href="/projects"
					onclick={(event) => handleLink(event, '/projects')}
				>
					View all
				</a>
			</div>

			{#if recent.length === 0}
				<div class="px-5 py-10 text-center">
					<p class="text-sm text-neutral-500">No projects yet.</p>
					<a
						class="btn btn-secondary btn-sm mt-3"
						href="/projects/new"
						onclick={(event) => handleLink(event, '/projects/new')}
					>
						Add your first project
					</a>
				</div>
			{:else}
				<ul class="divide-y divide-neutral-200">
					{#each recent as project}
						<li class="flex items-center gap-4 px-5 py-3.5">
							<span class="font-mono text-xs text-neutral-400">{project.index}</span>
							<div class="min-w-0 flex-1">
								<a
									class="truncate text-sm font-medium hover:underline"
									href={`/projects/${project.id}`}
									onclick={(event) => handleLink(event, `/projects/${project.id}`)}
								>
									{project.title}
								</a>
								<p class="mt-0.5 truncate text-xs text-neutral-500">
									{project.year} · {project.category}
								</p>
							</div>
							<div class="flex shrink-0 items-center gap-2">
								{#if project.featured}
									<span class="badge badge-accent">Featured</span>
								{/if}
								<span class="badge {project.published ? 'badge-dark' : 'badge-muted'}">
									{project.published ? 'Live' : 'Draft'}
								</span>
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</section>

		<div class="space-y-6 lg:col-span-2">
			<section class="card p-5" aria-labelledby="profile-snapshot">
				<div class="flex items-center justify-between gap-3">
					<h2 id="profile-snapshot" class="text-sm font-semibold tracking-tight">Profile</h2>
					<a
						class="text-xs font-medium text-neutral-500 hover:text-neutral-900"
						href="/settings"
						onclick={(event) => handleLink(event, '/settings')}
					>
						Edit
					</a>
				</div>
				<dl class="mt-4 space-y-3 text-sm">
					<div>
						<dt class="eyebrow">Name</dt>
						<dd class="mt-0.5 font-medium">{settings.name}</dd>
					</div>
					<div>
						<dt class="eyebrow">Role</dt>
						<dd class="mt-0.5 text-neutral-700">{settings.role}</dd>
					</div>
					<div>
						<dt class="eyebrow">Email</dt>
						<dd class="mt-0.5 truncate text-neutral-700">{settings.email}</dd>
					</div>
					<div>
						<dt class="eyebrow">Availability</dt>
						<dd class="mt-0.5 text-neutral-700">
							{settings.availability || 'Not set'}
						</dd>
					</div>
				</dl>
			</section>

			<section class="card p-5" aria-labelledby="setup-checklist">
				<div class="flex items-center justify-between gap-3">
					<h2 id="setup-checklist" class="text-sm font-semibold tracking-tight">Setup checklist</h2>
					<span class="badge badge-muted">{completed}/{checklist.length}</span>
				</div>
				<ul class="mt-4 space-y-2.5">
					{#each checklist as item}
						<li class="flex items-center gap-2.5 text-sm">
							<span
								class="flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold {item.done
									? 'border-emerald-200 bg-emerald-50 text-emerald-700'
									: 'border-neutral-200 bg-neutral-50 text-neutral-400'}"
							>
								{item.done ? '✓' : '·'}
							</span>
							<span class={item.done ? 'text-neutral-500 line-through' : 'text-neutral-700'}>
								{item.label}
							</span>
						</li>
					{/each}
				</ul>
				<p class="mt-4 text-xs text-neutral-500">
					Last updated {formatDate(settings.updatedAt)}
				</p>
			</section>
		</div>
	</div>
{/if}
