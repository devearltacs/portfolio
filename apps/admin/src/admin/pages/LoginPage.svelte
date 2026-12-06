<script lang="ts">
	import Notice from '../components/Notice.svelte';
	import { auth, login } from '../lib/auth.svelte';

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);
	let error = $state<string | null>(auth.error);

	async function submit(): Promise<void> {
		if (submitting) return;
		error = null;
		submitting = true;

		try {
			const message = await login(email.trim(), password);
			if (message) {
				error = message;
				password = '';
			}
		} finally {
			submitting = false;
		}
	}
</script>

<div class="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12">
	<div class="w-full max-w-sm">
		<div class="mb-6 flex items-center justify-center gap-2.5">
			<span
				class="flex size-9 items-center justify-center rounded-lg bg-white font-mono text-sm font-semibold text-neutral-900"
			>
				P
			</span>
			<span class="text-sm font-semibold tracking-tight text-white">Admin</span>
		</div>

		<div class="card p-6 sm:p-8">
			<p class="eyebrow">Welcome back</p>
			<h1 class="mt-2 text-2xl font-semibold tracking-tight">Sign in</h1>
			<p class="mt-1.5 text-sm text-neutral-500">Manage your portfolio content and settings.</p>

			{#if error}
				<div class="mt-5">
					<Notice message={error} />
				</div>
			{/if}

			<form
				class="mt-6 space-y-4"
				onsubmit={(event) => {
					event.preventDefault();
					void submit();
				}}
			>
				<label class="block">
					<span class="label">Email</span>
					<input
						class="input"
						type="email"
						name="email"
						autocomplete="username"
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
						autocomplete="current-password"
						required
						bind:value={password}
						placeholder="••••••••••"
					/>
				</label>

				<button class="btn btn-primary w-full" type="submit" disabled={submitting}>
					{submitting ? 'Signing in…' : 'Sign in'}
				</button>
			</form>
		</div>

		<p class="mt-6 text-center font-mono text-[10px] tracking-[0.18em] text-neutral-500 uppercase">
			Private administration area
		</p>
	</div>
</div>
