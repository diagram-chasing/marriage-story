<script lang="ts">
	import type { Component } from 'svelte';
	import * as m from '$lib/paraglide/messages';
	import { pooledRates } from '$data/siblings';
	import { percent } from '$data/percent';
	import { older, young } from '$data/figures.json';
	import { getTimeline, type Beat } from '$lib/components/story/timeline.svelte';
	import { houses, type HouseholdBeat } from '$data/households';
	import { isAgeBeat } from '$data/ages';
	import AgeBands from './AgeBands.svelte';
	import Bibi from './Bibi.svelte';
	import { whenNear } from '../story/scroll';
	import Records from './Records.svelte';
	import Opening from './villages/Opening.svelte';
	import Households from './villages/Households.svelte';

	const timeline = getTimeline();
	const isHousehold = (beat: Beat): beat is HouseholdBeat => Object.hasOwn(houses, beat);
	let { beat, print = false }: { beat: Beat; print?: boolean } = $props();
	let prepared = $state(false);
	let Interactive = $state.raw<Component>();

	// Both interactive charts occupy their own, single-step panels. Keep their
	// figures readable during a slow download or if the chunk is unavailable.
	async function prepare() {
		prepared = true;
		if (beat !== 'end' && beat !== 'ratio') return;
		const chart = beat === 'end' ? import('./map/India.svelte') : import('./Ratios.svelte');
		Interactive = await chart.then((module) => module.default).catch(() => undefined);
	}

	let care = $derived(
		timeline.frame.from === 'mismatch' && timeline.frame.to === 'care'
			? timeline.frame.progress
			: Number(beat === 'care')
	);
	// Read both dimensions together after the stage has sized itself to the passage.
	let bounds = $state.raw<DOMRectReadOnly>();
	const width = $derived(Math.round(bounds?.width ?? 0));
	const height = $derived(Math.round(bounds?.height ?? 0));
</script>

<div class="paper" class:map={beat === 'end'} {@attach whenNear(prepare)}>
	{#if beat === 'end'}
		{#if Interactive}
			<Interactive />
		{:else}
			<span
				>{m.comparison_result({
					state: m.all_states(),
					sisters: percent(pooledRates[0]),
					brothers: percent(pooledRates[1])
				})}</span
			>
		{/if}
	{:else}
		<div class="scene" class:family={isHousehold(beat)} bind:contentRect={bounds}>
			<!-- The voter records establish their own height on first render. -->
			{#if beat === 'ratio'}
				{#if Interactive}
					<Interactive />
				{:else}
					<div>
						<h3>{m.ratio_title()}</h3>
						{#each [m.period_before(), m.period_draft(), m.period_final()] as period, i (i)}
							<p>
								{period}
								{i ? m.period_roll() : m.period_sir()}. {m.ratio_values({
									young: young[i],
									old: older[i]
								})}
							</p>
						{/each}
					</div>
				{/if}
			{:else if (width && height && (prepared || print)) || beat === 'again'}
				{#if isHousehold(beat)}<Households {print} {beat} {width} {height} />
				{:else if isAgeBeat(beat)}<AgeBands {beat} />
				{:else if beat === 'mismatch' || beat === 'care'}<Bibi {care} />
				{:else if beat === 'again'}<Records />{/if}
			{:else if beat === 'home'}
				<Opening />
			{/if}
		</div>
	{/if}
</div>

<style>
	.paper {
		width: min(1180px, 100% - 2 * var(--gutter));
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 100%;
		min-height: 0;
		gap: 1svh;
	}
	.map {
		width: min(100% - 2 * var(--gutter), 155svh);
		gap: 0;
	}
	.scene {
		width: 100%;
		height: min(56svh, 610px);
		min-height: 0;
		container-type: size;
		position: relative;
		isolation: isolate;
		user-select: none;
		-webkit-user-select: none;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--serif);
		font-variant-numeric: tabular-nums;
	}
	/* Give both sets of chart switches the same type, target and underline. */
	.scene :global([data-slot='toggle-group-item']) {
		font: 500 clamp(1rem, min(4.8cqw, 5.2cqh), 1.3125rem) / 1.2 var(--serif);
		border-radius: 2px;
		height: clamp(30px, 10cqh, 44px);
		padding-inline: 0.55em;
	}
	.scene :global([data-slot='toggle-group-item'][data-state='off']) {
		color: var(--grey);
		text-decoration: underline 1px;
		text-underline-offset: 0.2em;
	}
	.scene :global(.cut) {
		color: var(--vio);
	}
	/* The household names become the record headings during the transfer. */
	.scene :global(.roll-name) {
		font: 600 1em/1.2 var(--serif);
		letter-spacing: -0.02em;
		padding: 0 0.14em;
		border-radius: 2px;
	}
	.scene :global(.roll-name.shifted) {
		color: var(--vio);
		text-decoration: none;
	}
	.scene :global(.roll-name.shifted)::after {
		content: '';
		position: absolute;
		left: 0;
		top: 48%;
		width: 100%;
		height: 0.125em;
		background: currentColor;
		transform: scaleX(var(--strike, 1));
		transform-origin: left;
	}
	.scene :global(.imprint) {
		font: 500 var(--label-size) / 1.3 var(--sans);
		letter-spacing: normal;
		color: var(--grey);
		text-wrap: balance;
	}
	.scene :global(.fig) {
		font: 600 clamp(22px, 4.6cqw, 42px) / 1.1 var(--serif);
		letter-spacing: -0.025em;
	}
	@media (max-width: 760px) {
		.paper {
			gap: 7px;
			padding: 10px 0;
		}
		.paper.map {
			padding: 0;
			gap: 0;
		}
	}
	@media (max-height: 700px) {
		.paper {
			padding: 0;
			gap: 4px;
		}
	}
	@media (max-height: 500px) and (orientation: landscape) {
		.paper {
			width: min(100% - 2 * var(--gutter), 850px);
		}
		.scene :global(.imprint) {
			font-size: 0.75rem;
		}
		.scene :global(.fig) {
			font-size: 20px;
		}
	}
	@media (max-width: 600px) and (orientation: portrait) {
		.scene {
			height: 100%;
		}
		.family {
			max-height: 155vw;
		}
		.scene :global(.fig) {
			font-size: clamp(24px, 7.6cqw, 32px);
		}
	}
</style>
