<script lang="ts">
	import Notice from '../components/Notice.svelte';
	import { api, errorMessage } from '../lib/api';
	import { auth, expireSession } from '../lib/auth.svelte';
	import { formatDate } from '../lib/format';

	let currentPassword = $state('');
	let newPassword = $state('');
	let confirmPassword = $state('');
	let saving = $state(false);
	let error = $state<string | null>(null);
	let success = $state<string | null>(null);

	let successTimer: ReturnType<typeof setTimeout> | undefined;

	async function changePassword(): Promise<void> {
		if (saving) return;
		error = null;
		success = null;

		if (newPassword.length < 10) {
			error = 'Use a new password with at least 10 characters.';
			return;
		}

		if (newPassword !== confirmPassword) {
			error = 'The new passwords do not match.';
			return;
		}

		saving = true;

		try {
			const response = await api.auth.password.$patch({
				json: { currentPassword, newPassword }
			});

			if (response.status === 401) {
				expireSession();
				return;
			}

			if (!response.ok) {
				error = await errorMessage(response);
				return;
			}

			currentPassword = '';
			newPassword = '';
			confirmPassword = '';
			success = 'Password updated. Other sessions have been signed out.';

			clearTimeout(successTimer);
			successTimer = setTimeout(() => {
				success = null;
			}, 6000);
		} catch {
			error = 'Unable to change the password. Check the server and try again.';
		} finally {
			saving = false;
		}
	}
</script>

<header>
	<p class="eyebrow">Account</p>
	<h1 class="mt-2 text-3xl font-semibold tracking-tight">Your account</h1>
	<p class="mt-1.5 text-sm text-neutral-500">
		Manage the credentials used to sign in to this dashboard.
	</p>
</header>

<div class="mt-8 grid gap-6 lg:grid-cols-2">
	<section class="card h-fit" aria-labelledby="account-details">
		<div class="card-section border-b border-neutral-200">
			<h2 id="account-details" class="text-sm font-semibold tracking-tight">Signed in as</h2>
		</div>
		<dl class="card-section space-y-4 text-sm">
			<div>
				<dt class="eyebrow">Name</dt>
				<dd class="mt-0.5 font-medium">{auth.user?.name ?? '—'}</dd>
			</div>
			<div>
				<dt class="eyebrow">Email</dt>
				<dd class="mt-0.5 text-neutral-700">{auth.user?.email ?? '—'}</dd>
			</div>
			{#if auth.user}
				<div>
					<dt class="eyebrow">Account created</dt>
					<dd class="mt-0.5 text-neutral-700">{formatDate(auth.user.createdAt)}</dd>
				</div>
			{/if}
		</dl>
		<div class="card-section border-t border-neutral-200">
			<p class="text-xs leading-relaxed text-neutral-500">
				The display name and details on your public site are managed in
				<a class="underline underline-offset-2 hover:text-neutral-900" href="/settings">
					Settings
				</a>.
			</p>
		</div>
	</section>

	<section class="card" aria-labelledby="password-heading">
		<div class="card-section border-b border-neutral-200">
			<h2 id="password-heading" class="text-sm font-semibold tracking-tight">Change password</h2>
			<p class="mt-1 text-xs text-neutral-500">
				Changing your password signs out every other active session.
			</p>
		</div>

		<form
			class="card-section space-y-4"
			onsubmit={(event) => {
				event.preventDefault();
				void changePassword();
			}}
		>
			{#if error}
				<Notice message={error} />
			{/if}
			{#if success}
				<Notice tone="success" message={success} />
			{/if}

			<label class="block">
				<span class="label">Current password</span>
				<input
					class="input"
					type="password"
					autocomplete="current-password"
					required
					bind:value={currentPassword}
				/>
			</label>

			<label class="block">
				<span class="label">New password</span>
				<input
					class="input"
					type="password"
					autocomplete="new-password"
					minlength="10"
					required
					bind:value={newPassword}
					placeholder="At least 10 characters"
				/>
			</label>

			<label class="block">
				<span class="label">Confirm new password</span>
				<input
					class="input"
					type="password"
					autocomplete="new-password"
					minlength="10"
					required
					bind:value={confirmPassword}
				/>
			</label>

			<div class="flex justify-end">
				<button class="btn btn-primary" type="submit" disabled={saving}>
					{saving ? 'Updating…' : 'Update password'}
				</button>
			</div>
		</form>
	</section>
</div>
