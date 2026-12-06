<script lang="ts">
	import Notice from '../components/Notice.svelte';
	import { completeSetup } from '../lib/auth.svelte';

	let setupToken = $state('');
	let adminName = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let siteName = $state('');
	let role = $state('');
	let description = $state('');
	let location = $state('');
	let siteUrl = $state('');

	let submitting = $state(false);
	let error = $state<string | null>(null);

	async function submit(): Promise<void> {
		if (submitting) return;
		error = null;

		if (password.length < 10) {
			error = 'Use a password with at least 10 characters.';
			return;
		}

		if (password !== confirmPassword) {
			error = 'The two passwords do not match.';
			return;
		}

		submitting = true;

		try {
			const message = await completeSetup({
				setupToken: setupToken.trim(),
				adminName: adminName.trim(),
				email: email.trim(),
				password,
				siteName: siteName.trim(),
				role: role.trim(),
				description: description.trim(),
				location: location.trim(),
				siteUrl: siteUrl.trim()
			});

			if (message) {
				error = message;
				password = '';
				confirmPassword = '';
			}
		} finally {
			submitting = false;
		}
	}
</script>

<div class="min-h-screen bg-neutral-100 px-4 py-10 sm:py-14">
	<div class="mx-auto w-full max-w-2xl">
		<div class="mb-8 flex items-center gap-2.5">
			<span
				class="flex size-9 items-center justify-center rounded-lg bg-neutral-900 font-mono text-sm font-semibold text-white"
			>
				P
			</span>
			<span class="text-sm font-semibold tracking-tight">Admin</span>
		</div>

		<p class="eyebrow">First-time setup</p>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">Create your admin account</h1>
		<p class="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
			This page is only available until the first account exists. Use the one-time setup token
			printed in the server logs, or the <code
				class="rounded bg-neutral-200 px-1 py-0.5 font-mono text-xs"
			>
				SETUP_TOKEN
			</code> value from your environment.
		</p>

		{#if error}
			<div class="mt-6">
				<Notice message={error} />
			</div>
		{/if}

		<form
			class="card mt-6"
			onsubmit={(event) => {
				event.preventDefault();
				void submit();
			}}
		>
			<section class="card-section">
				<h2 class="text-sm font-semibold tracking-tight">Setup token</h2>
				<label class="mt-4 block">
					<span class="label">One-time token</span>
					<input
						class="input font-mono"
						type="password"
						name="setupToken"
						autocomplete="off"
						required
						bind:value={setupToken}
						placeholder="Paste the token from the server logs"
					/>
					<span class="hint">The server prints this on startup while no account exists.</span>
				</label>
			</section>

			<section class="card-section">
				<h2 class="text-sm font-semibold tracking-tight">Admin account</h2>
				<div class="mt-4 grid gap-4 sm:grid-cols-2">
					<label class="block">
						<span class="label">Your name</span>
						<input
							class="input"
							name="adminName"
							autocomplete="name"
							required
							bind:value={adminName}
							placeholder="Earl Tacogdoy"
						/>
					</label>

					<label class="block">
						<span class="label">Email</span>
						<input
							class="input"
							type="email"
							name="email"
							autocomplete="email"
							required
							bind:value={email}
							placeholder="you@example.com"
						/>
					</label>

					<label class="block">
						<span class="label">Password</span>
						<input
							class="input"
							type="password"
							name="password"
							autocomplete="new-password"
							minlength="10"
							required
							bind:value={password}
							placeholder="At least 10 characters"
						/>
					</label>

					<label class="block">
						<span class="label">Confirm password</span>
						<input
							class="input"
							type="password"
							name="confirmPassword"
							autocomplete="new-password"
							minlength="10"
							required
							bind:value={confirmPassword}
							placeholder="Repeat the password"
						/>
					</label>
				</div>
			</section>

			<section class="card-section">
				<h2 class="text-sm font-semibold tracking-tight">Site details</h2>
				<p class="mt-1 text-xs text-neutral-500">You can change all of this later in Settings.</p>

				<div class="mt-4 grid gap-4 sm:grid-cols-2">
					<label class="block">
						<span class="label">Site name</span>
						<input
							class="input"
							name="siteName"
							required
							bind:value={siteName}
							placeholder="Earl Tacogdoy"
						/>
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
				</div>
			</section>

			<div class="flex flex-wrap items-center justify-end gap-3 px-5 py-4 sm:px-6">
				<button class="btn btn-primary" type="submit" disabled={submitting}>
					{submitting ? 'Creating account…' : 'Create account & finish setup'}
				</button>
			</div>
		</form>

		<p class="mt-6 text-center font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
			Setup closes permanently after the first account
		</p>
	</div>
</div>
