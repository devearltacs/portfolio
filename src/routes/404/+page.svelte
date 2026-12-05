<script lang="ts">
	import ErrorState from '#lib/components/ErrorState.svelte';
</script>

<svelte:head>
	<title>404 · Page not found</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<ErrorState status={404} message="The page you were looking for does not exist." />
