<script lang="ts">
	type Tone = 'error' | 'success' | 'info';

	let {
		tone = 'error',
		message,
		children
	}: { tone?: Tone; message?: string; children?: import('svelte').Snippet } = $props();

	const tones: Record<Tone, string> = {
		error: 'border-red-200 bg-red-50 text-red-700',
		success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
		info: 'border-neutral-200 bg-neutral-50 text-neutral-700'
	};
</script>

<div
	role={tone === 'error' ? 'alert' : 'status'}
	class="rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed {tones[tone]}"
>
	{#if message}
		{message}
	{:else}
		{@render children?.()}
	{/if}
</div>
