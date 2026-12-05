<script lang="ts">
	import { page } from '$app/state';
	import ErrorState from '#lib/components/ErrorState.svelte';
</script>

<svelte:head>
	<title>{page.status} · Page not found</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<ErrorState status={page.status} message={page.error?.message} />
