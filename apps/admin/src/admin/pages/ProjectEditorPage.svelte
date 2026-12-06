<script lang="ts">
	import { onMount } from 'svelte';
	import { COVER_PATTERN_LABELS, COVER_PATTERNS } from '$shared/constants';
	import type { CoverPattern, ProjectDto } from '$shared/types';
	import Notice from '../components/Notice.svelte';
	import Spinner from '../components/Spinner.svelte';
	import { api, errorMessage } from '../lib/api';
	import { expireSession } from '../lib/auth.svelte';
	import { slugify } from '../lib/format';
	import { handleLink, navigate } from '../lib/router.svelte';

	let { id = null }: { id?: string | null } = $props();

	const isEditing = $derived(id !== null);

	let loading = $state(true);
	let loaded = $state(false);
	let saving = $state(false);
	let deleting = $state(false);
	let notFound = $state(false);
	let error = $state<string | null>(null);
	let confirmDelete = $state(false);

	let title = $state('');
	let slug = $state('');
	let year = $state(String(new Date().getFullYear()));
	let category = $state('');
	let summary = $state('');
	let role = $state('');
	let client = $state('');
	let duration = $state('');
	let services = $state<string[]>([]);
	let pattern = $state<string>('grid');
	let bodyText = $state('');
	let url = $state('');
	let repository = $state('');
	let published = $state(true);
	let featured = $state(false);
	let sortOrder = $state('');
	let slugTouched = $state(false);

	onMount(() => {
		if (id !== null) {
			slugTouched = true;
			void load();
		} else {
			loading = false;
			loaded = true;
		}
	});

	async function load(): Promise<void> {
		if (!id) return;
		loading = true;
		error = null;

		try {
			const response = await api.projects[':id'].$get({ param: { id } });

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (response.status === 404) {
				notFound = true;
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			const project = (await response.json()) as ProjectDto;
			title = project.title;
			slug = project.slug;
			year = project.year;
			category = project.category;
			summary = project.summary;
			role = project.role;
			client = project.client;
			duration = project.duration;
			services = [...project.services];
			pattern = project.pattern;
			bodyText = project.body.join('\n\n');
			url = project.url;
			repository = project.repository;
			published = project.published;
			featured = project.featured;
			sortOrder = String(project.sortOrder);
			loaded = true;
		} catch {
			error = 'Unable to load this project. Is the API running?';
		} finally {
			loading = false;
		}
	}

	async function save(): Promise<void> {
		if (saving) return;
		error = null;

		const normalizedSlug = slugify(slug.trim() || title);

		if (!normalizedSlug) {
			error = 'Add a title or slug before saving.';
			return;
		}

		let sort: number | undefined;
		if (sortOrder.trim() !== '') {
			const parsed = Number(sortOrder);
			if (!Number.isInteger(parsed) || parsed < 0) {
				error = 'Sort order must be a whole number of 0 or more.';
				return;
			}
			sort = parsed;
		}

		const base = {
			slug: normalizedSlug,
			title: title.trim(),
			year: year.trim(),
			category: category.trim(),
			summary: summary.trim(),
			role: role.trim(),
			client: client.trim(),
			duration: duration.trim(),
			services: services.map((service) => service.trim()).filter(Boolean),
			pattern: pattern as CoverPattern,
			body: bodyText
				.split(/\n{2,}/)
				.map((paragraph) => paragraph.trim())
				.filter(Boolean),
			url: url.trim(),
			repository: repository.trim(),
			published,
			featured
		};

		const json = sort === undefined ? base : { ...base, sortOrder: sort };

		saving = true;

		try {
			const response =
				isEditing && id
					? await api.projects[':id'].$patch({ param: { id }, json })
					: await api.projects.$post({ json });

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			navigate('/projects');
		} catch {
			error = 'Unable to save the project. Check the server and try again.';
		} finally {
			saving = false;
		}
	}

	async function remove(): Promise<void> {
		if (!id || deleting) return;
		deleting = true;
		error = null;

		try {
			const response = await api.projects[':id'].$delete({ param: { id } });

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			navigate('/projects');
		} catch {
			error = 'Unable to delete the project. Try again.';
		} finally {
			deleting = false;
		}
	}

	function addService(): void {
		services = [...services, ''];
	}

	function removeService(index: number): void {
		services = services.filter((_, current) => current !== index);
	}
</script>

<div class="mb-6">
	<a
		class="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
		href="/projects"
		onclick={(event) => handleLink(event, '/projects')}
	>
		<span aria-hidden="true">←</span> All projects
	</a>
</div>

{#if loading}
	<div class="flex justify-center py-16">
		<Spinner label="Loading project…" />
	</div>
{:else if notFound}
	<div class="mx-auto max-w-md py-16 text-center">
		<p class="eyebrow">404</p>
		<h1 class="mt-2 text-2xl font-semibold tracking-tight">Project not found</h1>
		<p class="mt-2 text-sm text-neutral-500">It may have been deleted already.</p>
		<a
			class="btn btn-secondary mt-6"
			href="/projects"
			onclick={(event) => handleLink(event, '/projects')}
		>
			Back to projects
		</a>
	</div>
{:else if !loaded}
	<div class="mt-8 space-y-4">
		<Notice message={error ?? 'Unable to load this project.'} />
		<button class="btn btn-secondary" type="button" onclick={() => void load()}>Try again</button>
	</div>
{:else}
	<header class="flex flex-wrap items-end justify-between gap-4">
		<div class="min-w-0">
			<p class="eyebrow">{isEditing ? 'Edit project' : 'New project'}</p>
			<h1 class="mt-2 truncate text-3xl font-semibold tracking-tight">
				{title.trim() || 'Untitled project'}
			</h1>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<a
				class="btn btn-secondary"
				href="/projects"
				onclick={(event) => handleLink(event, '/projects')}
			>
				Cancel
			</a>
			<button class="btn btn-primary" type="submit" form="project-form" disabled={saving}>
				{saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create project'}
			</button>
		</div>
	</header>

	{#if error}
		<div class="mt-6">
			<Notice message={error} />
		</div>
	{/if}

	<form
		id="project-form"
		class="mt-8 grid gap-6 lg:grid-cols-3"
		onsubmit={(event) => {
			event.preventDefault();
			void save();
		}}
	>
		<div class="space-y-6 lg:col-span-2">
			<section class="card" aria-labelledby="details-heading">
				<div class="card-section border-b border-neutral-200">
					<h2 id="details-heading" class="text-sm font-semibold tracking-tight">Details</h2>
					<p class="mt-1 text-xs text-neutral-500">
						The main information shown in the project index.
					</p>
				</div>

				<div class="card-section grid gap-4 sm:grid-cols-2">
					<label class="block sm:col-span-2">
						<span class="label">Title</span>
						<input
							class="input"
							name="title"
							required
							bind:value={title}
							oninput={(event) => {
								if (!slugTouched) slug = slugify(event.currentTarget.value);
							}}
							placeholder="Monolith"
						/>
					</label>

					<label class="block">
						<span class="label">Slug</span>
						<input
							class="input font-mono text-xs"
							name="slug"
							required
							bind:value={slug}
							oninput={() => (slugTouched = true)}
							placeholder="monolith"
						/>
						<span class="hint">Lowercase letters, numbers and hyphens.</span>
					</label>

					<label class="block">
						<span class="label">Year</span>
						<input class="input" name="year" required bind:value={year} placeholder="2026" />
					</label>

					<label class="block">
						<span class="label">Category</span>
						<input
							class="input"
							name="category"
							required
							bind:value={category}
							placeholder="Identity / Web"
						/>
					</label>

					<label class="block">
						<span class="label">Role</span>
						<input
							class="input"
							name="role"
							required
							bind:value={role}
							placeholder="Design & Development"
						/>
					</label>

					<label class="block sm:col-span-2">
						<span class="label">Summary</span>
						<textarea
							class="textarea min-h-20"
							name="summary"
							required
							bind:value={summary}
							placeholder="A one or two sentence description of the project."></textarea>
					</label>

					<label class="block">
						<span class="label">Client</span>
						<input class="input" name="client" bind:value={client} placeholder="Studio name" />
					</label>

					<label class="block">
						<span class="label">Duration</span>
						<input class="input" name="duration" bind:value={duration} placeholder="6 weeks" />
					</label>

					<div class="sm:col-span-2">
						<div class="flex items-center justify-between gap-3">
							<span class="label">Services</span>
							<button class="btn btn-secondary btn-sm" type="button" onclick={addService}>
								Add service
							</button>
						</div>

						{#if services.length === 0}
							<p class="mt-2 text-xs text-neutral-500">No services listed yet.</p>
						{:else}
							<ul class="mt-2 space-y-2">
								{#each services as service, index}
									<li class="flex items-center gap-2">
										<input
											class="input mt-0"
											bind:value={services[index]}
											placeholder="Brand system"
											aria-label={`Service ${index + 1}`}
										/>
										<button
											class="btn btn-ghost btn-sm"
											type="button"
											onclick={() => removeService(index)}
										>
											Remove
										</button>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				</div>
			</section>

			<section class="card" aria-labelledby="body-heading">
				<div class="card-section border-b border-neutral-200">
					<h2 id="body-heading" class="text-sm font-semibold tracking-tight">Case study</h2>
					<p class="mt-1 text-xs text-neutral-500">Separate paragraphs with a blank line.</p>
				</div>
				<div class="card-section">
					<textarea
						class="textarea min-h-56"
						name="body"
						bind:value={bodyText}
						placeholder={'The brief…\n\nThe approach…\n\nThe outcome…'}></textarea>
				</div>
			</section>
		</div>

		<div class="space-y-6">
			<section class="card" aria-labelledby="publishing-heading">
				<div class="card-section border-b border-neutral-200">
					<h2 id="publishing-heading" class="text-sm font-semibold tracking-tight">Publishing</h2>
				</div>

				<div class="card-section space-y-5">
					<label class="flex items-start justify-between gap-4">
						<span>
							<span class="block text-sm font-medium text-neutral-900">Published</span>
							<span class="mt-0.5 block text-xs text-neutral-500">Visible on the public site.</span>
						</span>
						<input
							type="checkbox"
							class="mt-0.5 size-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
							bind:checked={published}
						/>
					</label>

					<label class="flex items-start justify-between gap-4">
						<span>
							<span class="block text-sm font-medium text-neutral-900">Featured</span>
							<span class="mt-0.5 block text-xs text-neutral-500">
								Highlight this project on the home page.
							</span>
						</span>
						<input
							type="checkbox"
							class="mt-0.5 size-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
							bind:checked={featured}
						/>
					</label>

					<label class="block">
						<span class="label">Sort order</span>
						<input
							class="input"
							name="sortOrder"
							inputmode="numeric"
							bind:value={sortOrder}
							placeholder="0"
						/>
						<span class="hint">Lower numbers appear first. Leave blank for the next position.</span>
					</label>

					<label class="block">
						<span class="label">Cover pattern</span>
						<select class="select" name="pattern" bind:value={pattern}>
							{#each COVER_PATTERNS as value}
								<option {value}>{COVER_PATTERN_LABELS[value]}</option>
							{/each}
						</select>
					</label>
				</div>
			</section>

			<section class="card" aria-labelledby="links-heading">
				<div class="card-section border-b border-neutral-200">
					<h2 id="links-heading" class="text-sm font-semibold tracking-tight">Links</h2>
				</div>

				<div class="card-section space-y-4">
					<label class="block">
						<span class="label">Live URL</span>
						<input
							class="input"
							type="url"
							name="url"
							bind:value={url}
							placeholder="https://example.com/work/monolith"
						/>
					</label>

					<label class="block">
						<span class="label">Repository</span>
						<input
							class="input"
							type="url"
							name="repository"
							bind:value={repository}
							placeholder="https://github.com/username/project"
						/>
					</label>
				</div>
			</section>

			{#if isEditing}
				<section class="card border-red-200" aria-labelledby="danger-heading">
					<div class="card-section">
						<h2 id="danger-heading" class="text-sm font-semibold tracking-tight text-red-700">
							Delete project
						</h2>
						<p class="mt-1 text-xs leading-relaxed text-neutral-500">
							This permanently removes the project and its case study.
						</p>

						{#if confirmDelete}
							<div class="mt-4 flex flex-wrap gap-2">
								<button
									class="btn btn-danger btn-sm"
									type="button"
									disabled={deleting}
									onclick={() => void remove()}
								>
									{deleting ? 'Deleting…' : 'Yes, delete permanently'}
								</button>
								<button
									class="btn btn-ghost btn-sm"
									type="button"
									onclick={() => (confirmDelete = false)}
								>
									Cancel
								</button>
							</div>
						{:else}
							<button
								class="btn btn-danger btn-sm mt-4"
								type="button"
								onclick={() => (confirmDelete = true)}
							>
								Delete project
							</button>
						{/if}
					</div>
				</section>
			{/if}
		</div>
	</form>
{/if}
