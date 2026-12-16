<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { stateName } from '$data/localize';
	import states from '$data/states.json';
	import TypeGaps from './TypeGaps.svelte';

	// Plain difference between the displayed sister and brother rates so every
	// state matches the map and sibling rolls exactly.
	const ranked = states
		.filter((state) => state.sisters !== undefined && state.brothers !== undefined)
		.map((state) => ({
			state,
			gap: Math.round((state.sisters! - state.brothers!) * 10) / 10
		}))
		.sort((a, b) => b.gap - a.gap)
		.map(({ state, gap }, i, all) => ({
			code: state.code,
			name: stateName(state),
			gap,
			label: (gap > 0 ? '+' : gap < 0 ? '−' : '') + Math.abs(gap).toFixed(1),
			jump: i ? all[i - 1].gap - gap : 0,
			anchor: ['UP', 'KL', 'ML'].includes(state.abbreviation!)
		}));
</script>

<figure>
	<figcaption>
		<h2>{m.gap_title()}</h2>
		<div class="explanation">{m.gap_caption()}</div>
		<div class="key">
			<span><b>+</b> {m.gap_sisters()}</span>
			<span><b>−</b> {m.gap_brothers()}</span>
		</div>
	</figcaption>
	<TypeGaps {ranked} />
</figure>

<style>
	figure {
		width: var(--story-column);
		margin: var(--quote-gap) auto 0;
		font: 500 var(--gap-size) / 1.24 var(--sans);
		font-variant-numeric: tabular-nums;
	}
	figcaption {
		color: var(--grey);
		text-align: left;
		text-wrap: balance;
		font-size: var(--label-size);
		line-height: 1.4;
		margin-bottom: var(--paragraph-gap);
	}
	h2 {
		font: 600 clamp(1.4rem, 2.15vw, 1.8rem) / 1.22 var(--display-face);
		color: var(--ink);
		margin-bottom: 0.42em;
		text-wrap: balance;
	}
	h2:lang(hi) {
		line-height: 1.45;
	}
	.key {
		display: flex;
		gap: 1.4em;
		margin-top: 1em;
		flex-wrap: wrap;
		row-gap: 0.22em;
	}
	.explanation {
		max-width: 36em;
		color: var(--ink);
		font-size: 1.08em;
		font-weight: 400;
	}
	.key span:first-child {
		color: var(--vio);
	}
	.key span:last-child {
		color: var(--pink);
	}
</style>
