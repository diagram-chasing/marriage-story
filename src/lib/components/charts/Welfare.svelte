<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { SOURCE_URLS } from '$data/sources';
	import RichText from '$lib/components/RichText.svelte';
</script>

<figure>
	<blockquote cite={SOURCE_URLS.wb_order}><RichText parts={m.order_text.parts()} /></blockquote>
	<figcaption>
		<a href={SOURCE_URLS.wb_order} target="_blank" rel="noreferrer">{m.order_source()}</a>
	</figcaption>
</figure>

<style>
	figure {
		display: grid;
		justify-items: start;
		width: var(--story-column);
		margin: var(--quote-gap) auto 0;
		padding-inline: var(--line) var(--caption-gap);
		border-inline-start: 2px solid color-mix(in srgb, var(--grey) 36%, transparent);
		gap: var(--caption-gap);
		text-wrap: pretty;
		user-select: text;
		-webkit-user-select: text;
	}
	blockquote {
		font: italic 400 0.93em / 1.38 var(--serif);
		letter-spacing: -0.01em;
		text-indent: -0.35em;
	}
	blockquote:lang(hi) {
		font-style: normal;
		line-height: 1.5;
		letter-spacing: normal;
	}
	blockquote :global(strong) {
		font-weight: 600;
	}
	blockquote :global(.shifted) {
		color: var(--vio);
	}
	figcaption {
		font: 400 var(--label-size) / 1.4 var(--sans);
		color: var(--grey);
		text-wrap: balance;
	}
	a {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
	}
</style>
