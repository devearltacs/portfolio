<script lang="ts">
	import ErrorState from '#lib/components/ErrorState.svelte';
	import Seo from '#lib/components/Seo.svelte';
</script>

<Seo title="Page not found" noindex />

<ErrorState status={404} message="The page you were looking for does not exist." />
