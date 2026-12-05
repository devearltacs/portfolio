<script lang="ts">
	interface Props {
		class?: string | undefined;
	}

	let { class: className = '' }: Props = $props();
</script>

<svg viewBox="0 0 32 32" class={className} fill="none" aria-hidden="true">
	<circle cx="16" cy="16" r="13.5" stroke="currentColor" stroke-width="1.5" />
	<line x1="6.5" y1="25.5" x2="25.5" y2="6.5" stroke="currentColor" stroke-width="1.5" />
</svg>
