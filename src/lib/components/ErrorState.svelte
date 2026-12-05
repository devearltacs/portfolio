<script lang="ts">
	import { resolve } from '$app/paths';

	interface Props {
		status: number;
		message?: string | undefined;
	}

	let { status, message }: Props = $props();
</script>

<main class="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
	<p class="text-sm font-medium tracking-widest text-neutral-500 uppercase">{status}</p>
	<h1 class="text-4xl font-bold tracking-tight">
		{status === 404 ? 'Page not found' : 'Something went wrong'}
	</h1>
	{#if message}
		<p class="max-w-md text-neutral-600">{message}</p>
	{/if}
	<a
		href={resolve('/')}
		class="mt-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
	>
		Back home
	</a>
</main>
