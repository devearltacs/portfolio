<script lang="ts">
	let { label = 'Loading' }: { label?: string } = $props();
</script>

<span class="inline-flex items-center gap-2 text-sm text-neutral-500">
	<span
		class="size-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900"
		aria-hidden="true"
	></span>
	<span>{label}</span>
</span>
