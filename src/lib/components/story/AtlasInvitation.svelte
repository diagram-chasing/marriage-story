<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import * as m from '$lib/paraglide/messages';
	import { sirAtlas } from '$config';
</script>

<aside>
	<p>{m.atlas_invitation()}</p>
	<a href={sirAtlas.url} lang="en">
		{sirAtlas.title}
		<ArrowUpRight size="0.8em" strokeWidth={1.75} aria-hidden="true" />
	</a>
</aside>

<style>
	aside {
		width: var(--story-column);
		margin: max(var(--section-gap), 28svh) auto 0;
		text-align: center;
	}
	p {
		max-width: 16em;
		margin-inline: auto;
		color: var(--pink);
		font: italic 400 1em/1.35 var(--serif);
		text-wrap: balance;
	}
	p:lang(hi) {
		font-style: normal;
		line-height: 1.5;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 0.18em;
		min-height: 44px;
		margin-top: var(--label-gap);
		color: var(--invitation-gold);
		font: 700 1.32em/1.2 var(--serif);
		letter-spacing: -0.025em;
		text-decoration: underline 1px;
		text-underline-offset: 0.16em;
	}
	aside:lang(hi) a {
		font-family: 'PT Serif Wordmark', serif;
	}
	a:is(:hover, :focus-visible) {
		color: var(--ink);
	}
</style>
