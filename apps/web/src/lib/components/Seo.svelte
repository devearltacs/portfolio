<script lang="ts">
	import { page } from '$app/state';
	import { fallbackSite } from '#lib/config';

	interface Props {
		/** Page title. When it differs from the site name it is suffixed. */
		title?: string;
		/** Meta description for this page. */
		description?: string;
		/** Absolute path or URL to a social preview image (recommended 1200x630). */
		image?: string;
		/** Open Graph object type. */
		type?: 'website' | 'article';
		/** Keep this page out of search indexes. */
		noindex?: boolean;
	}

	let { title, description, image, type = 'website', noindex = false }: Props = $props();

	const site = $derived(page.data.site ?? fallbackSite);
	const resolvedTitle = $derived(title ?? site.name);
	const resolvedDescription = $derived(description ?? site.description);
	const fullTitle = $derived(
		resolvedTitle === site.name ? resolvedTitle : `${resolvedTitle} · ${site.name}`
	);
	const baseUrl = $derived(site.siteUrl || fallbackSite.siteUrl);
	const canonical = $derived(new URL(page.url.pathname, baseUrl).href);
	const imageUrl = $derived(image ? new URL(image, baseUrl).href : undefined);
	const card = $derived(image ? 'summary_large_image' : 'summary');
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={resolvedDescription} />
	<link rel="canonical" href={canonical} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}

	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={resolvedDescription} />
	<meta property="og:url" content={canonical} />
	{#if imageUrl}
		<meta property="og:image" content={imageUrl} />
	{/if}

	<meta name="twitter:card" content={card} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={resolvedDescription} />
	{#if imageUrl}
		<meta name="twitter:image" content={imageUrl} />
	{/if}
</svelte:head>
