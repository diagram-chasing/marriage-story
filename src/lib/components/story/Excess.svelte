<script lang="ts">
	import type { StoryNumbers } from '$data/storyNumbers';
	import { getReading } from './reading.svelte';
	import { measureText } from '$charts/measure.svelte';
	import { ease } from '$charts/villages/routes';
	import { prefersReducedMotion } from 'svelte/motion';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';
	import { displayName } from '$data/localize';
	import { observe } from './scroll';
	import { rollText, strikePath } from './excess';

	let { numbers }: { numbers: StoryNumbers } = $props();
	const reading = getReading();
	const hi = getLocale() === 'hi';
	const measure = measureText('400');
	const measureCount = measureText('700', hi ? 0 : -0.035);
	const countWidth = $derived(
		Math.max(measureCount(numbers.actual), measureCount(numbers.expected))
	);
	let width = $state(0);
	const { first, meena, rest, font } = $derived(rollText(displayName, measure, width || 165));
	let section: HTMLElement;
	let difference: HTMLParagraphElement;

	$effect(() => {
		if (reading.reader) return;
		const sheets = Array.from(section.querySelectorAll<HTMLElement>('.roll'));
		return observe(section, () => {
			const focus = window.innerHeight * 0.54;
			const lineHeight = parseFloat(getComputedStyle(sheets[0]).lineHeight);
			const bounds = sheets.map((sheet) => sheet.getBoundingClientRect());
			const paths = bounds.map(({ top, bottom, height }) => {
				if (prefersReducedMotion.current || bottom <= focus) return 'none';
				if (top >= focus) return 'inset(100% 0 0)';
				// Avoid accumulated subpixel rounding on a long roll.
				const lines = Math.round(height / lineHeight);
				return strikePath(focus - top, height / lines);
			});
			// Let the reader see Meena crossed out before naming the gap.
			const extraLines = (focus - bounds[2].top) / lineHeight;
			const reveal = ease((extraLines - 0.5) / 2);
			difference.style.setProperty('--reveal', String(reveal));
			sheets.forEach((sheet, i) => sheet.style.setProperty('--path', paths[i]));
		});
	});
</script>

{#snippet roll(more: boolean)}
	<div class="roll" class:more style:font-size={font + 'px'} aria-hidden="true">
		{#each ['paper', 'ink'] as layer (layer)}
			<div class={layer}>
				{#if more}<mark>{meena}</mark>{rest}{:else}{first}{/if}
			</div>
		{/each}
	</div>
{/snippet}

<section id="excess" bind:this={section}>
	<p class="intro">{m.excess_intro()}</p>

	<h2 class="turn">{m.excess_heading()}</h2>
	<div class="comparison" class:still={reading.reader} style:--count-width={countWidth}>
		<p class="estimate" bind:clientWidth={width}>
			<strong>{numbers.expected}</strong>
			{m.excess_expected()}
		</p>
		<p class="actual">
			<strong>{numbers.actual}</strong>
			{m.excess_actual()}
		</p>
		{@render roll(false)}
		{@render roll(false)}
		<p class="difference" bind:this={difference} style:--digits={measureCount(numbers.difference)}>
			<strong>{numbers.difference}</strong>
			{m.excess_difference()}
		</p>
		{@render roll(true)}
	</div>
</section>

<style>
	section {
		margin-top: var(--figure-gap);
	}
	.intro {
		width: var(--story-column);
		margin-inline: auto;
		font-size: var(--body);
		text-wrap: pretty;
	}
	h2 {
		margin: calc(1.6 * var(--line)) auto var(--caption-gap);
		text-align: center;
	}
	.comparison {
		width: min(100% - 2 * var(--gutter), 1010px);
		margin-inline: auto;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: clamp(22px, 5vw, 84px);
		text-align: center;
		text-wrap: balance;
	}
	.still .ink {
		clip-path: none;
	}
	.estimate,
	.actual {
		container-type: inline-size;
		font: 500 clamp(0.9375rem, 1.25vw, 1.125rem) / 1.35 var(--sans);
		padding-bottom: var(--line);
	}
	strong {
		display: block;
		font: 700 var(--number) / 1.12 var(--serif);
		letter-spacing: -0.035em;
		color: var(--ink);
	}
	.estimate strong,
	.actual strong {
		margin-bottom: 0.15em;
		font-size: min(var(--number), 8.7vw, 100cqw / var(--count-width));
	}
	.difference {
		container-type: inline-size;
		align-self: center;
		font: italic 400 min(1.1em, 5.6vw) / 1.2 var(--serif);
		letter-spacing: -0.015em;
	}
	@media screen and (prefers-reduced-motion: no-preference) {
		.comparison:not(.still) .difference {
			position: sticky;
			align-self: start;
			top: calc(54svh - min(9svh, 17vw));
			margin-top: var(--line);
			opacity: var(--reveal, 1);
		}
	}
	.difference strong {
		color: var(--invitation-gold);
		font-size: min(2.4 * var(--number), 94cqw / var(--digits));
		margin-bottom: 0.14em;
	}
	.difference:lang(hi) {
		font-style: normal;
	}
	.roll {
		display: grid;
		line-height: 1.66;
		white-space: pre;
		text-align-last: justify;
		user-select: none;
	}
	.roll > div {
		grid-area: 1 / 1;
	}
	.paper {
		color: var(--roll-ink);
	}
	.ink {
		background: var(--background);
		clip-path: var(--path, none);
		text-decoration: line-through 0.08em;
	}
	.more .ink {
		color: var(--vio);
	}
	mark {
		background: var(--mark);
		color: inherit;
	}
	.paper mark {
		color: var(--mulberry);
		background: var(--pink);
	}
	section:lang(hi) :is(p, strong) {
		letter-spacing: normal;
		line-height: 1.5;
	}
	section:lang(hi) .roll {
		line-height: 1.8;
	}
</style>
