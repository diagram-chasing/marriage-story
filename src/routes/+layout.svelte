<script lang="ts">
	import '../app.css';
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Footer from '$lib/components/Footer.svelte';
	import { story } from '$lib/site';

	// Keep the comparison families out of the published font assets.
	const loadTypeStudy = import.meta.env.DEV
		? () => import('$lib/components/TypeStudy.svelte')
		: null;
	const trackVisits = import.meta.env.PROD && import.meta.env.VITE_PREVIEW !== 'true';
	let { children } = $props();
</script>

<svelte:head>
	{#if trackVisits && story.analyticsId}
		<script
			defer
			data-domain={story.analyticsId}
			src="https://analytics.aman.bh/js/script.js"
		></script>
	{/if}
</svelte:head>

<main class="min-h-screen bg-background">
	{@render children?.()}
</main>

<Footer />

{#if loadTypeStudy && browser && page.route.id === '/' && page.url.searchParams.has('type')}
	{#await loadTypeStudy() then { default: TypeStudy }}
		<TypeStudy />
	{/await}
{/if}
