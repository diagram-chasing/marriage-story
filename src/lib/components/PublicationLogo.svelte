<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { CANONICAL_ORIGIN, story } from '$lib/site';

	let { wordmark = false }: { wordmark?: boolean } = $props();
</script>

<a href={CANONICAL_ORIGIN} aria-label={m.logo_home({ site: story.siteName })}>
	{#if wordmark}
		<span lang="en">{story.siteName}</span>
	{:else}
		<enhanced:img
			loading="lazy"
			src="$lib/assets/dc-logo.png?w=240&format=avif;webp"
			alt={story.siteName}
		/>
	{/if}
</a>

<style>
	:global(html:lang(hi)) span {
		--wordmark-font: 'PT Serif Wordmark';
	}
	a {
		display: inline-flex;
		align-items: center;
		flex: none;
		min-height: 40px;
	}
	a :global(img) {
		width: var(--logo-width, 116px);
		height: auto;
	}
	:global(main:has(.edition) + footer) a {
		filter: invert(1);
		mix-blend-mode: screen;
	}
	span {
		color: var(--ink);
		font:
			700 clamp(1.075rem, 1.65vw, 1.375rem) / 1.1 var(--wordmark-font, 'PT Serif'),
			serif;
		font-variant-caps: small-caps;
		letter-spacing: 0.065em;
		word-spacing: 0.08em;
	}
</style>
