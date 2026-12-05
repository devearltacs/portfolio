<script lang="ts">
	import { page } from '$app/state';
	import ErrorState from '#lib/components/ErrorState.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const title = $derived(page.status === 404 ? 'Page not found' : 'Something went wrong');
</script>

<Seo {title} noindex />

<ErrorState status={page.status} message={page.error?.message} />
