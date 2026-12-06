<script lang="ts">
	import { onMount } from 'svelte';
	import { DESIGN_TOGGLES } from '$shared/constants';
	import type { DesignSettings, SettingsDto, SocialLink } from '$shared/types';
	import Notice from '../components/Notice.svelte';
	import Spinner from '../components/Spinner.svelte';
	import { api, errorMessage } from '../lib/api';
	import { expireSession } from '../lib/auth.svelte';

	let loading = $state(true);
	let loaded = $state(false);
	let saving = $state(false);
	let error = $state<string | null>(null);
	let success = $state<string | null>(null);

	let name = $state('');
	let role = $state('');
	let description = $state('');
	let email = $state('');
	let location = $state('');
	let availability = $state('');
	let siteUrl = $state('');
	let socials = $state<SocialLink[]>([]);
	let design = $state<DesignSettings>(emptyDesign());

	let successTimer: ReturnType<typeof setTimeout> | undefined;

	function emptyDesign(): DesignSettings {
		return {
			showHero: true,
			showMarquee: true,
			showProjects: true,
			showAbout: true,
			showBusinessCard: true,
			showContact: true,
			showSocialLinks: true,
			showAvailability: true
		};
	}

	function apply(settings: SettingsDto): void {
		name = settings.name;
		role = settings.role;
		description = settings.description;
		email = settings.email;
		location = settings.location;
		availability = settings.availability;
		siteUrl = settings.siteUrl;
		socials = settings.socials.map((social) => ({ ...social }));
		design = { ...settings.design };
		loaded = true;
	}

	function flash(message: string): void {
		success = message;
		clearTimeout(successTimer);
		successTimer = setTimeout(() => {
			success = null;
		}, 4000);
	}

	onMount(() => {
		void load();
		return () => clearTimeout(successTimer);
	});

	async function load(): Promise<void> {
		loading = true;
		error = null;

		try {
			const response = await api.settings.$get();
			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			apply((await response.json()) as SettingsDto);
		} catch {
			error = 'Unable to load settings. Is the API running?';
		} finally {
			loading = false;
		}
	}

	async function save(): Promise<void> {
		if (saving) return;
		saving = true;
		error = null;
		success = null;

		const payload = {
			name: name.trim(),
			role: role.trim(),
			description: description.trim(),
			email: email.trim(),
			location: location.trim(),
			availability: availability.trim(),
			siteUrl: siteUrl.trim(),
			socials: socials
				.filter((social) => social.label.trim() !== '' || social.url.trim() !== '')
				.map((social) => ({ label: social.label.trim(), url: social.url.trim() })),
			design: { ...design }
		};

		try {
			const response = await api.settings.$patch({ json: payload });

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			apply((await response.json()) as SettingsDto);
			flash('Settings saved.');
		} catch {
			error = 'Unable to save settings. Check the server and try again.';
		} finally {
			saving = false;
		}
	}

	function addSocial(): void {
		socials = [...socials, { label: '', url: '' }];
	}

	function removeSocial(index: number): void {
		socials = socials.filter((_, current) => current !== index);
	}
</script>

<header class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="eyebrow">Configuration</p>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">Settings</h1>
		<p class="mt-1.5 text-sm text-neutral-500">
			Your profile, links and the sections shown on your site.
		</p>
	</div>

	<button class="btn btn-primary" type="submit" form="settings-form" disabled={saving || loading}>
		{saving ? 'Saving…' : 'Save changes'}
	</button>
</header>

{#if loading}
	<div class="mt-10 flex justify-center py-12">
		<Spinner label="Loading settings…" />
	</div>
{:else if error && !loaded}
	<div class="mt-8 space-y-4">
		<Notice message={error} />
		<button class="btn btn-secondary" type="button" onclick={() => void load()}>Try again</button>
	</div>
{:else}
	<form
		id="settings-form"
		class="mt-8 space-y-6"
		onsubmit={(event) => {
			event.preventDefault();
			void save();
		}}
	>
		{#if error}
			<Notice message={error} />
		{/if}
		{#if success}
			<Notice tone="success" message={success} />
		{/if}

		<section class="card" aria-labelledby="profile-heading">
			<div class="card-section border-b border-neutral-200">
				<h2 id="profile-heading" class="text-sm font-semibold tracking-tight">Profile</h2>
				<p class="mt-1 text-xs text-neutral-500">The core introduction used across the site.</p>
			</div>

			<div class="card-section grid gap-4 sm:grid-cols-2">
				<label class="block">
					<span class="label">Name</span>
					<input class="input" name="name" required bind:value={name} placeholder="Earl Tacogdoy" />
				</label>

				<label class="block">
					<span class="label">Role / title</span>
					<input
						class="input"
						name="role"
						required
						bind:value={role}
						placeholder="Software Engineer"
					/>
				</label>

				<label class="block sm:col-span-2">
					<span class="label">Short description</span>
					<textarea
						class="textarea"
						name="description"
						required
						bind:value={description}
						placeholder="A developer focused on thoughtful websites and applications."></textarea>
					<span class="hint">Shown in the hero and in search/social previews.</span>
				</label>

				<label class="block">
					<span class="label">Email</span>
					<input
						class="input"
						type="email"
						name="email"
						required
						bind:value={email}
						placeholder="hello@example.com"
					/>
				</label>

				<label class="block">
					<span class="label">Location</span>
					<input
						class="input"
						name="location"
						bind:value={location}
						placeholder="Remote / Worldwide"
					/>
				</label>

				<label class="block sm:col-span-2">
					<span class="label">Availability</span>
					<input
						class="input"
						name="availability"
						bind:value={availability}
						placeholder="Open for select projects"
					/>
					<span class="hint">
						Leave blank to hide the availability line, even if it is enabled below.
					</span>
				</label>
			</div>
		</section>

		<section class="card" aria-labelledby="links-heading">
			<div class="card-section border-b border-neutral-200">
				<h2 id="links-heading" class="text-sm font-semibold tracking-tight">Site &amp; links</h2>
				<p class="mt-1 text-xs text-neutral-500">
					The canonical URL of your portfolio and your profiles.
				</p>
			</div>

			<div class="card-section space-y-5">
				<label class="block">
					<span class="label">Site URL</span>
					<input
						class="input"
						type="url"
						name="siteUrl"
						bind:value={siteUrl}
						placeholder="https://example.com"
					/>
				</label>

				<div>
					<div class="flex items-center justify-between gap-3">
						<span class="label">Social links</span>
						<button class="btn btn-secondary btn-sm" type="button" onclick={addSocial}>
							Add link
						</button>
					</div>

					{#if socials.length === 0}
						<p
							class="mt-3 rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500"
						>
							No social links yet. Add one to show it on your site.
						</p>
					{:else}
						<ul class="mt-3 space-y-2.5">
							{#each socials as social, index}
								<li class="flex flex-col gap-2 sm:flex-row sm:items-start">
									<input
										class="input mt-0 sm:w-40 sm:shrink-0"
										bind:value={social.label}
										placeholder="GitHub"
										aria-label={`Social link ${index + 1} label`}
									/>
									<input
										class="input mt-0 min-w-0 flex-1"
										type="url"
										bind:value={social.url}
										placeholder="https://github.com/username"
										aria-label={`Social link ${index + 1} URL`}
									/>
									<button
										class="btn btn-ghost btn-sm sm:mt-0.5"
										type="button"
										onclick={() => removeSocial(index)}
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

		<section class="card" aria-labelledby="design-heading">
			<div class="card-section border-b border-neutral-200">
				<h2 id="design-heading" class="text-sm font-semibold tracking-tight">Design sections</h2>
				<p class="mt-1 text-xs text-neutral-500">Turn parts of the public site on or off.</p>
			</div>

			<ul class="divide-y divide-neutral-200">
				{#each DESIGN_TOGGLES as toggle}
					<li class="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
						<div>
							<p class="text-sm font-medium text-neutral-900">{toggle.label}</p>
							<p class="mt-0.5 text-xs leading-relaxed text-neutral-500">{toggle.description}</p>
						</div>
						<label class="relative inline-flex shrink-0 cursor-pointer items-center">
							<input
								type="checkbox"
								class="peer sr-only"
								bind:checked={design[toggle.key]}
								aria-label={toggle.label}
							/>
							<span
								class="h-6 w-11 rounded-full bg-neutral-300 transition peer-checked:bg-neutral-900 peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-900/20 peer-focus-visible:ring-offset-2"
							></span>
							<span
								class="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition peer-checked:translate-x-5"
							></span>
						</label>
					</li>
				{/each}
			</ul>
		</section>

		<div class="flex items-center justify-end gap-3">
			<button class="btn btn-primary" type="submit" disabled={saving}>
				{saving ? 'Saving…' : 'Save changes'}
			</button>
		</div>
	</form>
{/if}
