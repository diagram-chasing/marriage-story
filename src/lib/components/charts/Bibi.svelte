<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { SOURCE_URLS } from '$data/sources';

	let { care }: { care: number } = $props();
</script>

<section style:--care={care} style:--settle={Math.min(1, care / 0.74)} aria-label={m.bibi_label()}>
	<div class="records">
		<p><span class="record-label">{m.bibi_old()}</span><em>{m.jahanara()}</em></p>
		<p><span class="record-label">{m.bibi_new()}</span><em>{m.khusnuda()}</em></p>
	</div>
	{#if care}
		<blockquote inert={care < 0.5}>
			{m.application_quote()}
			<cite
				>{m.quote_credit()}
				<a href={SOURCE_URLS.scroll} target="_blank" rel="noreferrer">{m.quote_source()}</a></cite
			>
		</blockquote>
	{/if}
</section>

<style>
	section {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: center;
		font: 500 min(10.5cqw, 12cqh, 4rem) / 1.14 var(--serif);
		letter-spacing: -0.03em;
	}
	.records {
		display: contents;
	}
	.records p,
	blockquote {
		grid-area: 1/1;
	}
	.records p {
		display: grid;
		justify-items: center;
		gap: 0.26em;
	}
	.records p:first-child {
		transform: translateY(calc(-18cqh - 20cqh * var(--settle)));
		color: color-mix(in srgb, var(--grey) calc(100% * var(--settle)), var(--ink));
	}
	.records p:first-child em {
		transform: scale(calc(1 - 0.29 * var(--settle)));
		transform-origin: top;
	}
	.records p:last-child {
		transform: translateY(calc(14cqh - 28cqh * var(--settle)));
		color: color-mix(in srgb, var(--pink) calc(100% * var(--settle)), var(--ink));
	}
	.records p:last-child em {
		transform: scale(calc(1 + 0.26 * var(--settle)));
		transform-origin: top;
	}
	.record-label {
		font: 530 clamp(0.9375rem, 1.25vw, 1.15rem) / 1.3 var(--sans);
		letter-spacing: normal;
		color: var(--pink);
		opacity: calc(1 - 0.26 * var(--settle));
	}
	.records p:lang(hi),
	blockquote:lang(hi) {
		letter-spacing: normal;
		line-height: 1.22;
	}
	em:lang(hi),
	blockquote:lang(hi) {
		font-style: normal;
	}
	blockquote {
		opacity: clamp(0, (var(--care) - 0.58) / 0.42, 1);
		transform: translateY(24cqh);
		text-wrap: balance;
		font: italic 500 min(9.25cqw, 10.5cqh, 3.5rem) / 1.14 var(--serif);
	}
	cite {
		display: block;
		margin-top: min(3.5cqh, 1.25rem);
		font: 400 var(--label-size) / 1.4 var(--sans);
		letter-spacing: normal;
		color: var(--grey);
	}
	a {
		text-decoration: underline;
		text-underline-offset: 0.17em;
	}
	@container (max-height:300px) {
		.records p {
			gap: 0.12em;
			font-size: min(8cqh, 10cqw);
		}
		blockquote {
			font-size: min(8cqw, 8.2cqh);
		}
		cite {
			margin-top: 0.5em;
		}
	}
	@container (max-height:235px) and (min-width:540px) {
		.records p:is(:first-child, :last-child) {
			transform: translateY(calc(-20cqh * var(--settle)));
			font-size: min(4.2cqw, 12cqh);
			margin-inline-end: 50%;
		}
		.records p:last-child {
			margin-inline: 50% 0;
		}
	}
</style>
