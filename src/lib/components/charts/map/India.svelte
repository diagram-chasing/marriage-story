<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { stateName } from '$data/localize';
	import StateSelect from '$lib/components/StateSelect.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import { getTimeline } from '$lib/components/story/timeline.svelte';
	import { overview, roles } from './layout';
	import { pooledRates, siblingStates } from '$data/siblings';
	import { percent } from '$data/percent';

	const timeline = getTimeline();
	const maps = $derived(overview());
	let side = $state(0);
	const regions = $derived(maps[side]);
	const all = { name: m.all_states(), sisters: pooledRates[0], brothers: pooledRates[1] };
	const items = [
		{ value: 'india', label: all.name },
		...siblingStates.map((state) => ({ value: state.code, label: stateName(state) }))
	];
	let svg: SVGSVGElement;
	let hovered = $state('');
	const active = $derived(hovered || timeline.selectedState);
	const current = $derived(siblingStates.find((s) => s.code === active) ?? all);

	// Use the same per-100 difference as StateGaps so state comparisons match.
	function conclusion(sisters: number, brothers: number) {
		const diff = Math.abs(sisters - brothers).toFixed(1);
		return sisters > brothers ? m.map_sisters.parts({ diff }) : m.map_brothers.parts({ diff });
	}

	function select(code: string) {
		hovered = '';
		timeline.selectedState = code;
	}

	// Include the space between letters and lines in the touch targets.
	function target(event: MouseEvent) {
		const region = event.target instanceof Element && event.target.closest('[data-face]');
		if (region) return region.getAttribute('data-code') ?? '';
		const matrix = svg.getScreenCTM();
		if (!matrix) return '';
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		let best = 2.5;
		let code = '';
		for (const { state, words } of regions) {
			for (const { x, y } of words) {
				const distance = ((x - point.x) / 14) ** 2 + ((y - point.y) / 7) ** 2;
				if (distance >= best) continue;
				best = distance;
				code = state.sisters == null ? '' : state.code;
			}
		}
		return code;
	}
</script>

<div class="atlas">
	<div class="readout">
		<div class="picker">
			<StateSelect
				{items}
				value={timeline.selectedState || 'india'}
				label={stateName(current)}
				onValueChange={(value) => select(value === 'india' ? '' : value)}
			/>
		</div>
		<div class="rates">
			{#each roles as role, i (role)}
				<button class="rate" type="button" aria-pressed={side === i} onclick={() => (side = i)}>
					<span>{i ? m.brothers() : m.sisters()}</span>
					<b>{percent(current[role])}</b>
				</button>
			{/each}
		</div>
		<div class="finding">
			{#if Math.max(current.sisters, current.brothers) < 1}
				{m.map_low()}
			{:else if current.sisters === current.brothers}
				{m.map_equal()}
			{:else}
				<RichText parts={conclusion(current.sisters, current.brothers)} />
			{/if}
		</div>
	</div>

	<!-- The picker supplies the same choices to keyboard and screen reader users. -->
	<svg
		bind:this={svg}
		viewBox="-14 -14 586 606"
		aria-hidden="true"
		role="presentation"
		onpointermove={(event) => {
			if (event.pointerType === 'mouse') hovered = target(event);
		}}
		onpointerleave={() => (hovered = '')}
		onclick={(event) => {
			const code = target(event);
			select(code === timeline.selectedState ? '' : code);
		}}
	>
		{#each regions as { state, face, words } (state.code)}
			<g
				data-code={state.sisters == null ? undefined : state.code}
				data-face={face}
				class:active={active === state.code}
				class:muted={!!active && active !== state.code}
			>
				{#each words as word, j (j)}
					<g
						transform={'translate(' + word.x + ' ' + word.y + ')'}
						style:font-size={word.size + 'px'}
					>
						<text y="3.3" class:deletion={word.fraction === 1}>{word.name}</text>
						{#if word.fraction > 0 && word.fraction < 1}
							<text
								class="deletion"
								aria-hidden="true"
								y="3.3"
								style:clip-path={'inset(0 ' + (1 - word.fraction) * 100 + '% 0 0)'}
								>{word.name}</text
							>
						{/if}
					</g>
				{/each}
			</g>
		{/each}
	</svg>

	<div class="sr-only" aria-live="polite">
		{m.comparison_result({
			state: stateName(current),
			sisters: percent(current.sisters),
			brothers: percent(current.brothers)
		})}
	</div>
</div>

<style>
	.atlas {
		width: min(100%, 1150px);
		height: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr);
		align-items: center;
		gap: 3vw;
	}
	svg {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		min-height: 0;
		font: 10px var(--serif);
		text-anchor: middle;
		letter-spacing: -0.015em;
		fill: var(--map-unavailable);
		user-select: none;
	}
	[data-code] {
		fill: var(--ink);
		cursor: pointer;
	}
	[data-face='1'],
	[data-face='3'] {
		font-style: italic;
	}
	[data-face='0'],
	[data-face='2'] {
		font-weight: 600;
	}
	[data-code]:is([data-face='3'], [data-face='2']) {
		fill: var(--grey);
	}
	.muted {
		opacity: 0.24;
	}
	[data-code]:not(.active) text:not(.deletion) {
		fill-opacity: 0.8;
	}
	.deletion {
		fill: var(--vio);
		stroke: var(--vio);
		stroke-width: 0.045em;
		stroke-linejoin: round;
		transform-box: fill-box;
	}
	[data-code].active {
		fill: var(--ink);
	}
	@media (prefers-reduced-motion: no-preference) {
		g {
			transition:
				opacity 160ms ease-out,
				fill 160ms ease-out;
		}
	}
	.readout {
		grid-area: 1 / 2;
		display: grid;
		gap: clamp(20px, 3.6svh, 40px);
		justify-items: center;
	}
	.picker {
		max-width: 100%;
		font: 700 var(--body) / 1.18 var(--serif);
	}
	.picker :global(.state-trigger) {
		background: transparent;
	}
	.rates {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		width: min(100%, 21rem);
	}
	.rate {
		display: grid;
		gap: 0.28em;
		font: italic 400 clamp(19px, 1.8vw, 25px) / 1.2 var(--serif);
		cursor: pointer;
	}
	.rate:is([aria-pressed='true'], :hover) span {
		text-decoration: underline 1px;
		text-underline-offset: 0.25em;
	}
	.rate[aria-pressed='false'] b {
		color: var(--grey);
	}
	.rate:lang(hi) {
		font-style: normal;
	}
	b {
		color: var(--vio);
		font: 700 var(--number) / 1.1 var(--serif);
		letter-spacing: -0.03em;
		font-variant-numeric: tabular-nums;
	}
	.finding {
		font: 400 clamp(17px, 1.55vw, 22px) / 1.35 var(--sans);
		text-wrap: balance;
		max-width: 19em;
		color: var(--ink);
	}
	.finding :global(strong) {
		color: var(--invitation-gold);
		white-space: nowrap;
	}
	@media (max-width: 760px) {
		.atlas {
			grid-template-columns: 100%;
			grid-template-rows: 13rem minmax(0, 1fr);
			gap: 1rem;
		}
		.readout {
			grid-area: 1 / 1;
			gap: 14px;
			width: min(100%, 390px);
			justify-self: center;
		}
		svg {
			grid-area: 2 / 1;
			width: min(100vw - 24px, 500px);
			justify-self: center;
		}
		.deletion {
			stroke-width: 0.065em;
		}
	}
</style>
