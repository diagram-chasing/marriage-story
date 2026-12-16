<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { displayName } from '$data/localize';
	import { scaleLinear } from 'd3';
	import { older, young } from '$data/figures.json';
	import * as ToggleGroup from '$lib/components/ui/toggle-group';
	import { getTimeline } from '$lib/components/story/timeline.svelte';
	import { pools } from './rolls/layout';
	import { measure } from './measure.svelte';

	const timeline = getTimeline();
	const periods = [
		[m.period_before(), m.period_sir()],
		[m.period_draft(), m.period_roll()],
		[m.period_final(), m.period_roll()]
	];
	const cohorts = [
		{ key: 'under', label: m.under_forty(), values: young },
		{ key: 'over', label: m.forty_and_over(), values: older }
	];
	// The 20 states and UTs with a readable final roll. Take women's names from each in turn.
	const states = [
		'S24',
		'S22',
		'S11',
		'S15',
		'S25',
		'S10',
		'S16',
		'S20',
		'S02',
		'S12',
		'S14',
		'S04',
		'S21',
		'S26',
		'S05',
		'S28',
		'U01',
		'U02',
		'U03',
		'U06'
	];
	const names = [
		...new Set(
			pools[states[0]][0].flatMap((_, i) => states.map((code) => pools[code][0][i])).filter(Boolean)
		)
	].map(displayName);
	const segments = periods.length - 1;
	const runs = Array.from({ length: cohorts.length * segments }, (_, i) =>
		names.filter((_, j) => j % (cohorts.length * segments) === i)
	);
	let width = $state(0);
	let height = $state(0);
	let size = $derived(Math.min(52, width * 0.071, height * 0.17));
	let column = $derived(width / periods.length);
	let y = $derived(
		scaleLinear([Math.min(...young, ...older), Math.max(...young, ...older)], [height - size, size])
	);

	// Names form the connecting strokes. Leave a clear space around each figure.
	function connector(x: number, start: number, end: number, words: string[]) {
		const rise = end - start;
		const length = Math.hypot(column, rise);
		const padding = Math.min(
			(size * 1.08 * length) / column,
			(size * 0.78 * length) / Math.abs(rise)
		);
		const room = length - 2 * padding;
		const font = Math.min(18, Math.max(11, size * 0.5));
		const angle = (Math.atan2(rise, column) * 180) / Math.PI;
		let line = '';
		for (const word of words) {
			const next = line ? line + ' ' + word : word;
			if (measure(next) * font <= room * 1.12) line = next;
		}
		if (!line) line = words.reduce((a, b) => (measure(a) < measure(b) ? a : b));
		return {
			line,
			font: Math.min(font * 1.1, room / measure(line)),
			transform: `translate(${x} ${(start + end) / 2}) rotate(${angle})`
		};
	}
</script>

<section class="ratios" aria-label={m.ratio_rolls()}>
	<h3 class="section-label">{m.ratio_title()}</h3>
	<div class="cohorts">
		<ToggleGroup.Root
			type="single"
			spacing={1}
			class="contents"
			value={timeline.selected('ratio')}
			onValueChange={(value) => value && timeline.choose(value, 'ratio')}
			aria-label={m.age_group()}
		>
			{#each cohorts as cohort (cohort.key)}
				<ToggleGroup.Item value={cohort.key}>{cohort.label}</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	</div>
	<svg bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
		{#if width && height}
			{#each cohorts as { key, values }, k (key)}
				<g class:active={timeline.selected('ratio') === key}>
					{#each values as value, i (i)}
						{@const x = (i + 0.5) * column}
						<text class="figure" {x} y={y(value)} font-size={size}>{value}</text>
						{#if i > 0}
							{@const link = connector(
								i * column,
								y(values[i - 1]),
								y(value),
								runs[k * segments + i - 1]
							)}
							<text transform={link.transform} font-size={link.font}>{link.line}</text>
						{/if}
					{/each}
				</g>
			{/each}
		{/if}
	</svg>
	<ol>
		{#each periods as [date, roll], i (date)}
			<li>
				{date} <span class="roll">{roll}</span><span class="sr-only"
					>. {m.ratio_values({ young: young[i], old: older[i] })}</span
				>
			</li>
		{/each}
	</ol>
</section>

<style>
	.ratios {
		width: min(100%, 1040px);
		height: 100%;
		display: grid;
		grid-template-rows: auto auto minmax(0, 1fr) auto;
		gap: var(--caption-gap);
		container-type: inline-size;
	}
	.cohorts {
		display: flex;
		justify-content: center;
		gap: min(4cqw, 1rem);
	}
	.cohorts :global([data-slot='toggle-group-item']) {
		min-height: 44px;
	}
	.cohorts :global([data-state='on']) {
		color: var(--mulberry);
		background: var(--invitation-gold);
		font-weight: 700;
		text-decoration: none;
	}
	svg {
		width: 100%;
		height: 100%;
		text-anchor: middle;
		dominant-baseline: central;
	}
	g {
		fill: var(--roll-ink);
	}
	g.active {
		fill: var(--invitation-gold);
	}
	.figure {
		letter-spacing: -0.03em;
	}
	g.active .figure {
		font-weight: 600;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		color: var(--grey);
		font: 500 clamp(0.9375rem, min(4.2cqw, 5.4cqh), 1.0625rem) / 1.24 var(--sans);
		text-wrap: balance;
	}
	li {
		padding-inline: 0.25em;
	}
	@container (max-width: 570px) {
		.roll {
			display: block;
		}
	}
	@container (max-height: 240px) {
		.ratios {
			grid-template-rows: auto minmax(0, 1fr) auto;
			grid-template-columns: 1fr 1fr;
			justify-content: center;
			column-gap: min(4cqw, 1rem);
			align-items: center;
		}
		h3 {
			justify-self: end;
		}
		.cohorts {
			justify-self: start;
		}
		svg,
		ol {
			grid-column: 1 / -1;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		g {
			transition: fill 180ms ease;
		}
	}
</style>
