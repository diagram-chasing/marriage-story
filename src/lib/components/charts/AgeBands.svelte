<script lang="ts">
	import * as m from '$lib/paraglide/messages';

	import { ages, type AgeBeat } from '$data/ages';
	import { bandRows } from './bands';
	import { getTimeline } from '$lib/components/story/timeline.svelte';
	import { percent } from '$data/percent';

	let { beat }: { beat: AgeBeat } = $props();
	const timeline = getTimeline();
	let chart = $derived(ages[beat]);
	let notice = $derived(beat === 'notices');
	let active = $derived(Number(timeline.selected(beat) ?? chart.focus));
	let focusChange = $derived(timeline.frame.from === 'ages' && timeline.frame.to === 'twenties');
	let focus = $derived(
		focusChange
			? Number(timeline.selected('ages') ?? ages.ages.focus) * (1 - timeline.frame.progress) +
					Number(timeline.selected('twenties') ?? ages.twenties.focus) * timeline.frame.progress
			: active
	);
	let width = $state(0);
	let rowHeight = $state(0);
	let size = $derived(Math.min(22, Math.max(11, width / 8.6), Math.max(10, rowHeight * 0.7)));
	// Both wings start at zero and use the same domain, including when selecting a row.
	let limit = $derived(
		Math.ceil(Math.max(...chart.rows.flatMap((r) => [r.left, r.right])) / 10) * 10
	);
	let rows = $derived(
		bandRows(chart, beat, width, size, limit)
			.map((sides, index) => ({ sides, index }))
			.reverse()
	);
</script>

{#snippet bandCells(sides: (typeof rows)[number]['sides'], age: string)}
	{#each sides as side, k (k)}
		{#if k === 1}<span class="label">{age}</span>{/if}
		<span class="side">
			<span class="run" style:width={(100 * side.rate) / limit + '%'}>
				<span class="print" aria-hidden="true" style:font-size={side.font + 'px'}>
					{#each side.ink as name (name)}<span>{name}</span>{/each}
				</span>
			</span>
		</span>
	{/each}
{/snippet}

{#snippet scaleTicks()}
	{#each [0, limit / 2, limit] as tick (tick)}
		<span class="tick">{tick}%</span>
	{/each}
{/snippet}

<section
	class="bands"
	class:scrubbing={focusChange}
	style:--count={rows.length}
	class:notice
	aria-label={chart.caption()}
>
	<header aria-live="polite">
		{#each chart.labels as label, k (k)}
			{#if k}<span class="age">{m.age_label()}<b>{chart.rows[active].age}</b></span>{/if}
			<span>{label()}<b>{percent(k ? chart.rows[active].right : chart.rows[active].left)}</b></span>
		{/each}
	</header>
	{#each rows as { sides, index: i }, rowIndex (chart.rows[i].age)}
		{@const age = chart.rows[i].age}
		{@const label =
			age + ', ' + sides.map((s, k) => chart.labels[k]() + ' ' + percent(s.rate)).join(', ')}
		{#if rowIndex === 0}
			<button
				type="button"
				class="band"
				bind:clientHeight={rowHeight}
				class:focus={i === active}
				style:--emphasis={Math.max(0, 1 - Math.abs(i - focus))}
				aria-pressed={i === active}
				aria-label={label}
				onclick={() => timeline.choose(String(i), beat)}
			>
				{@render bandCells(sides, age)}
			</button>
		{:else}
			<button
				type="button"
				class="band"
				class:focus={i === active}
				style:--emphasis={Math.max(0, 1 - Math.abs(i - focus))}
				aria-pressed={i === active}
				aria-label={label}
				onclick={() => timeline.choose(String(i), beat)}
			>
				{@render bandCells(sides, age)}
			</button>
		{/if}
	{/each}
	<div class="band scale" aria-hidden="true">
		<span class="side" bind:clientWidth={width}>{@render scaleTicks()}</span>
		<span></span>
		<span class="side">{@render scaleTicks()}</span>
	</div>
</section>

<style>
	.bands {
		width: min(95%, 930px);
		container-type: inline-size;
		display: grid;
		height: min(100%, 510px);
		grid-template-rows: auto repeat(var(--count), minmax(0, 1fr)) auto;
		--age: clamp(4rem, 18cqw, 5.375rem);
	}

	header {
		display: grid;
		grid-template-columns: 1fr var(--age) 1fr;
		margin-bottom: min(3cqh, 20px);
		font: 500 var(--label-size) / 1.3 var(--sans);
		color: var(--grey);
	}
	header b {
		display: block;
		color: var(--vio);
		font: 600 var(--number) / 1.1 var(--serif);
		letter-spacing: -0.03em;
	}
	.age b {
		white-space: nowrap;
		font-size: clamp(14px, min(3.45cqw, 5.4cqh), 24px);
		line-height: 1.6;
	}
	.notice b,
	.age b {
		color: var(--ink);
	}
	.band {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--age) minmax(0, 1fr);
		align-items: center;
		width: 100%;
		font: 500 clamp(12px, min(4.2cqw, 4.4cqh), 18px) / 1.1 var(--sans);
		height: 100%;
		min-height: 0;
		font-variant-numeric: tabular-nums;
	}
	.side {
		display: flex;
		align-items: center;
		height: 100%;
		min-width: 0;
	}
	.side:first-child {
		flex-direction: row-reverse;
	}
	.run {
		position: relative;
		color: color-mix(in srgb, var(--vio) calc(100% * var(--emphasis)), var(--ink));
	}
	.print {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		white-space: nowrap;
		font: 600 1em/1.2 var(--serif);
		letter-spacing: -0.015em;
	}
	.print span:only-child {
		margin: auto;
	}
	.run::after {
		content: '';
		position: absolute;
		top: 48%;
		left: 0;
		width: 100%;
		height: max(1.5px, 0.125em);
		background: currentColor;
	}
	.bands:not(.notice) .print {
		font-weight: calc(400 + 200 * var(--emphasis));
	}
	.bands:not(.notice) .run::after {
		height: max(1px, calc(0.075em + 0.05em * var(--emphasis)));
	}
	.notice .run {
		color: var(--ink);
	}
	.notice .print {
		font-style: italic;
		font-weight: 500;
	}
	.notice .run::after {
		top: 94%;
		background: var(--route);
	}
	button.band .side {
		opacity: calc(0.56 + 0.44 * var(--emphasis));
	}
	button.band:not(.focus):focus-visible .side {
		opacity: 1;
	}
	@media (hover: hover) and (pointer: fine) {
		button.band:not(.focus):hover .side {
			opacity: 0.72;
		}
	}
	.label {
		justify-self: center;
		white-space: nowrap;
		padding: 0.15em 0.25em;
		color: var(--grey);
		border-radius: 2px;
	}
	.focus .label {
		background: var(--pink);
		color: var(--mulberry);
		font-weight: 700;
	}
	.scale .side {
		justify-content: space-between;
		align-items: start;
	}
	.scale {
		margin-top: 4px;
		height: 1.6em;
	}
	.tick {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 0;
		color: var(--grey);
		font-size: var(--tick-size);
	}
	.tick::before {
		content: '';
		height: 0.32em;
		border-left: 1px solid;
		margin-bottom: 0.25em;
	}
	@media (prefers-reduced-motion: no-preference) {
		.bands:not(.scrubbing) button.band .side {
			transition: opacity 180ms ease-out;
		}
	}
	@container (max-height:350px) {
		header {
			margin-bottom: 1.5cqh;
		}
	}
	@container (max-height:245px) {
		header {
			display: flex;
			justify-content: space-around;
		}
		.age b {
			line-height: inherit;
			font-size: 1.1em;
		}
		header b {
			display: inline;
			font-size: 1.1em;
			margin-left: 0.5em;
		}
		.tick::before {
			display: none;
		}
		.label {
			padding-block: 0;
		}
		.band {
			font-size: 11px;
		}
	}
</style>
