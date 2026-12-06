<script lang="ts">
	import { onMount } from 'svelte';
	import type { ProjectDto } from '$shared/types';
	import Notice from '../components/Notice.svelte';
	import Spinner from '../components/Spinner.svelte';
	import { api, errorMessage } from '../lib/api';
	import { expireSession } from '../lib/auth.svelte';
	import { handleLink } from '../lib/router.svelte';

	let loading = $state(true);
	let loaded = $state(false);
	let error = $state<string | null>(null);
	let projects = $state<ProjectDto[]>([]);
	let busyId = $state<string | null>(null);
	let confirmDeleteId = $state<string | null>(null);

	const publishedCount = $derived(projects.filter((project) => project.published).length);
	const draftCount = $derived(projects.length - publishedCount);

	onMount(() => {
		void load();
	});

	async function load(): Promise<void> {
		loading = true;
		error = null;

		try {
			const response = await api.projects.$get();
			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			const body = (await response.json()) as { projects: ProjectDto[] };
			projects = body.projects;
			loaded = true;
		} catch {
			error = 'Unable to load projects. Is the API running?';
		} finally {
			loading = false;
		}
	}

	async function togglePublished(project: ProjectDto): Promise<void> {
		if (busyId) return;
		busyId = project.id;
		error = null;

		try {
			const response = await api.projects[':id'].$patch({
				param: { id: project.id },
				json: { published: !project.published }
			});

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			const updated = (await response.json()) as ProjectDto;
			projects = projects.map((current) => (current.id === updated.id ? updated : current));
		} catch {
			error = 'Unable to update the project. Try again.';
		} finally {
			busyId = null;
		}
	}

	async function remove(project: ProjectDto): Promise<void> {
		if (busyId) return;
		busyId = project.id;
		error = null;

		try {
			const response = await api.projects[':id'].$delete({ param: { id: project.id } });

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			projects = projects.filter((current) => current.id !== project.id);
			confirmDeleteId = null;
		} catch {
			error = 'Unable to delete the project. Try again.';
		} finally {
			busyId = null;
		}
	}
</script>

<header class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="eyebrow">Content</p>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">Projects</h1>
		<p class="mt-1.5 text-sm text-neutral-500">
			Add, edit and control which projects are visible on your site.
		</p>
	</div>

	<a
		class="btn btn-primary"
		href="/projects/new"
		onclick={(event) => handleLink(event, '/projects/new')}
	>
		New project
	</a>
</header>

{#if loading}
	<div class="mt-10 flex justify-center py-12">
		<Spinner label="Loading projects…" />
	</div>
{:else if error && !loaded}
	<div class="mt-8 space-y-4">
		<Notice message={error} />
		<button class="btn btn-secondary" type="button" onclick={() => void load()}>Try again</button>
	</div>
{:else}
	{#if error}
		<div class="mt-6">
			<Notice message={error} />
		</div>
	{/if}

	<div class="mt-6 flex flex-wrap items-center gap-2">
		<span class="badge badge-dark">{publishedCount} published</span>
		<span class="badge badge-muted">{draftCount} drafts</span>
	</div>

	<section class="card mt-4" aria-label="Project list">
		{#if projects.length === 0}
			<div class="px-6 py-14 text-center">
				<p class="text-sm font-medium text-neutral-900">No projects yet</p>
				<p class="mx-auto mt-1 max-w-sm text-sm text-neutral-500">
					Create your first project to start building the work section of your portfolio.
				</p>
				<a
					class="btn btn-primary mt-5"
					href="/projects/new"
					onclick={(event) => handleLink(event, '/projects/new')}
				>
					Add a project
				</a>
			</div>
		{:else}
			<ul class="divide-y divide-neutral-200">
				{#each projects as project}
					<li class="px-5 py-4 sm:px-6">
						<div class="flex flex-col gap-4 sm:flex-row sm:items-center">
							<div class="flex min-w-0 items-start gap-4">
								<span class="mt-0.5 font-mono text-xs text-neutral-400">{project.index}</span>
								<div class="min-w-0">
									<div class="flex flex-wrap items-center gap-2">
										<a
											class="truncate text-sm font-semibold hover:underline"
											href={`/projects/${project.id}`}
											onclick={(event) => handleLink(event, `/projects/${project.id}`)}
										>
											{project.title}
										</a>
										{#if project.featured}
											<span class="badge badge-accent">Featured</span>
										{/if}
										<span class="badge {project.published ? 'badge-dark' : 'badge-muted'}">
											{project.published ? 'Live' : 'Draft'}
										</span>
									</div>
									<p class="mt-1 truncate text-xs text-neutral-500">
										{project.year} · {project.category} ·
										<span class="font-mono">{project.slug}</span>
									</p>
								</div>
							</div>

							<div class="flex flex-wrap items-center gap-2 sm:ml-auto">
								<button
									class="btn btn-secondary btn-sm"
									type="button"
									disabled={busyId === project.id}
									onclick={() => void togglePublished(project)}
								>
									{project.published ? 'Hide' : 'Show'}
								</button>
								<a
									class="btn btn-secondary btn-sm"
									href={`/projects/${project.id}`}
									onclick={(event) => handleLink(event, `/projects/${project.id}`)}
								>
									Edit
								</a>

								{#if confirmDeleteId === project.id}
									<button
										class="btn btn-danger btn-sm"
										type="button"
										disabled={busyId === project.id}
										onclick={() => void remove(project)}
									>
										{busyId === project.id ? 'Deleting…' : 'Confirm delete'}
									</button>
									<button
										class="btn btn-ghost btn-sm"
										type="button"
										onclick={() => (confirmDeleteId = null)}
									>
										Cancel
									</button>
								{:else}
									<button
										class="btn btn-ghost btn-sm"
										type="button"
										onclick={() => (confirmDeleteId = project.id)}
									>
										Delete
									</button>
								{/if}
							</div>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/if}
