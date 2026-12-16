<script lang="ts">
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';
	import { stateName } from '$data/localize';
	import translations from '$data/forms.hi.json';
	import forms from '$data/voter_id_forms.json';

	const hi = getLocale() === 'hi';
	const hindi: Record<string, { service: string }> = translations;
	// Keep the shortest labels at the narrowest points, beside the shared field.
	const examples = [0, 1, 2, 5, 4, 3, 6, 7]
		.map((i) => forms[i])
		.map(({ state, service }) => ({
			place: stateName({ name: state }),
			service: hi ? hindi[state].service : service
		}));
</script>

<figure aria-label={m.forms_label()}>
	<figcaption>{m.voter_id_no()}</figcaption>
	<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
		<path d="M50 7V93 M11 50H89 M21 22L79 78 M79 22L21 78" vector-effect="non-scaling-stroke" />
	</svg>
	<ul>
		{#each examples as { place, service } (place)}
			<li>
				<span>{place}</span>
				<strong>{service}</strong>
			</li>
		{/each}
	</ul>
</figure>

<style>
	figure {
		position: relative;
		container-type: size;
		width: min(100% - 2 * var(--gutter), 1000px);
		height: 100%;
		font-family: var(--serif);
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--grey);
		stroke-width: 1.9;
		stroke-linecap: round;
		stroke-dasharray: 0.1 6;
		opacity: 0.78;
	}
	figcaption,
	li {
		position: absolute;
		left: var(--x, 50%);
		top: var(--y, 50%);
		transform: translate(-50%, -50%);
		width: max-content;
		background: var(--background);
		text-align: center;
	}
	figcaption {
		z-index: 1;
		padding: 0.08em 0.26em 0.13em;
		font: 700 clamp(1rem, 5.1cqw, 2.9rem) / 1.08 var(--serif);
		letter-spacing: -0.035em;
		background: var(--mark);
		color: var(--invitation-gold);
		box-shadow: 0 0 0 clamp(5px, 1.2cqw, 14px) var(--background);
	}
	li {
		display: grid;
		justify-items: center;
		gap: 0.28em;
		max-width: 32%;
		font-size: clamp(1rem, min(3cqw, 5.7cqh), 2rem);
		box-shadow: 0 0 0 clamp(5px, 1.3cqw, 14px) var(--background);
	}
	span {
		font: 500 var(--label-size) / 1.25 var(--sans);
		color: var(--grey);
	}
	strong {
		font-weight: 600;
		line-height: 1.06;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	li:first-child {
		--y: 7%;
	}
	li:last-child {
		--y: 93%;
	}
	li:nth-child(2),
	li:nth-child(6) {
		--x: 21%;
	}
	li:nth-child(3),
	li:nth-child(7) {
		--x: 79%;
	}
	li:nth-child(2),
	li:nth-child(3) {
		--y: 20%;
	}
	li:nth-child(6),
	li:nth-child(7) {
		--y: 80%;
	}
	li:nth-child(4) {
		--x: 12.5%;
	}
	li:nth-child(5) {
		--x: 87.5%;
	}
	li:nth-child(4),
	li:nth-child(5) {
		max-width: 25%;
	}
	:lang(hi):is(strong, figcaption) {
		letter-spacing: normal;
		line-height: 1.2;
	}
	@container (max-width: 690px) {
		li {
			font-size: clamp(1rem, 5cqw, 1.35rem);
			gap: 4px;
			max-width: 37%;
		}
		li:first-child,
		li:last-child {
			max-width: 80%;
		}
		svg {
			stroke-width: 1.6;
			stroke-dasharray: 0.1 4.5;
		}
		li:nth-child(2),
		li:nth-child(3) {
			--y: 22%;
		}
		li:nth-child(6),
		li:nth-child(7) {
			--y: 78%;
		}
		li:nth-child(4) {
			--x: 12%;
		}
		li:nth-child(5) {
			--x: 88%;
		}
		li:nth-child(4),
		li:nth-child(5) {
			max-width: 24%;
			font-size: clamp(0.94rem, 4.9cqw, 1.35rem);
		}
		figcaption {
			font-size: clamp(1.0625rem, 5.65cqw, 1.85rem);
		}
		span {
			font-size: clamp(0.8125rem, 4cqw, 1rem);
		}
	}
</style>
