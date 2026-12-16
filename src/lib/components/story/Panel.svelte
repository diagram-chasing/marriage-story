<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { getReading } from './reading.svelte';
	import Forms from './Forms.svelte';
	import Rolls from './Rolls.svelte';
	import ChartLayer from '$charts/ChartLayer.svelte';
	import { Timeline, type Beat } from '$lib/components/story/timeline.svelte';
	import { still } from '$lib/components/story/motion';
	import { arrival, passage, position, observe } from './scroll';

	let { steps, children }: { steps: Beat[]; children?: Snippet<[Snippet<[number]>]> } = $props();
	const first = untrack(() => steps[0]);
	const reading = getReading();
	const timeline = new Timeline();
	timeline.facing = true;
	timeline.frame = still(first);
	let root: HTMLElement;
	let picture = $state<HTMLDivElement>()!;
	let comparisonStep = $state(0);
	const comparison = first === 'groups' || first === 'contrast' || first === 'ages';
	const arriving = first === 'ajay' || first === 'update';
	const family = first === 'home' || first === 'ajay' || first === 'link' || first === 'update';

	// Each illustration owns a short piece of the timeline. No scrolling, snapping
	// or text replacement is performed here. Only the picture reads scroll position.
	$effect(() => {
		if (!children || reading.reader) return;
		const [intro, ...paragraphs] = root.querySelectorAll<HTMLElement>('[data-step]');
		// A comparison enters below its first paragraph and rests below its
		// last one. Measure both with their margins included in the padding.
		const opening = intro?.firstElementChild;
		const closing = comparison && paragraphs.at(-1)?.firstElementChild;
		const copyHeights: Record<string, number> = {};
		const sizes = new ResizeObserver((entries) => {
			for (const { target, borderBoxSize } of entries) {
				const size = borderBoxSize[0].blockSize + 'px';
				if (target === opening) root.style.setProperty('--intro', size);
				else if (target === picture) root.style.setProperty('--picture', size);
				else if (target === closing) root.style.setProperty('--room', size);
				else {
					(target as HTMLElement).style.setProperty('--copy-height', size);
					if (first === 'home')
						copyHeights[target.parentElement!.dataset.step!] = borderBoxSize[0].blockSize;
				}
			}
			if (first === 'home')
				root.style.setProperty(
					'--longest-copy',
					Math.ceil(Math.max(0, ...Object.values(copyHeights))) + 'px'
				);
		});
		if (opening) {
			sizes.observe(opening, { box: 'border-box' });
			sizes.observe(picture, { box: 'border-box' });
			for (const paragraph of paragraphs)
				sizes.observe(paragraph.firstElementChild!, { box: 'border-box' });
		}
		function update() {
			// Measure progress relative to the pinned text, so centering the
			// panel doesn't change how far each paragraph drives the animation.
			const inset = parseFloat(getComputedStyle(paragraphs[0]).scrollMarginTop);
			const pictureTop = parseFloat(getComputedStyle(picture).top);
			const room = pictureTop - inset;
			const reduced = prefersReducedMotion.current;
			const distances = paragraphs.map((el) => {
				const { top, height } = el.getBoundingClientRect();
				const key = el.dataset.step!;
				const hold = height - el.firstElementChild!.getBoundingClientRect().height;
				const { distance, gather } = passage(key, top - inset, room, hold, reduced);
				if (key === 'revision' || key === 'reverse') timeline.gather = gather;
				return distance;
			});
			if (first === 'contrast' || first === 'groups') {
				comparisonStep = Number(distances[0] >= 0.5);
				return;
			}
			// The age comparison highlights only the two ages named in the text.
			let frame = position(steps, distances, reduced || first === 'ages');
			if (arriving && !reduced && frame.from === first && frame.to === first) {
				const gap = intro.getBoundingClientRect().height - opening!.getBoundingClientRect().height;
				const p = arrival(
					paragraphs[0].getBoundingClientRect().top,
					pictureTop,
					gap,
					window.innerHeight,
					picture.getBoundingClientRect().height,
					!!picture.querySelector('.stacked')
				);
				if (p < 1)
					frame = {
						from: 'contrast',
						to: first,
						progress: p
					};
			}
			const prev = timeline.frame;
			if (frame.from !== prev.from || frame.to !== prev.to || frame.progress !== prev.progress)
				timeline.frame = frame;
		}
		const stop = untrack(() => observe(root, update));
		return () => {
			stop();
			sizes.disconnect();
			timeline.frame = still(first);
			timeline.gather = 0;
			comparisonStep = 0;
			for (const key of ['--intro', '--picture', '--room', '--longest-copy'])
				root.style.removeProperty(key);
		};
	});
</script>

{#snippet chart(beat: Beat, step: number)}
	{#if first === 'forms'}
		<Forms />
	{:else if first === 'groups' || first === 'contrast'}
		<Rolls kind={first} {step} />
	{:else}
		<ChartLayer {beat} />
	{/if}
{/snippet}

<!-- Use the same graphic and controls in both views. With no scroll timeline
     each paragraph keeps its own resting frame in the normal document flow. -->
{#snippet inlinePicture(index: number)}
	{#if reading.reader}
		<div class="picture" class:family>
			{@render chart(steps[index] ?? first, index)}
		</div>
	{/if}
{/snippet}

<section
	class="sequence"
	class:pinned={!!children && !reading.reader}
	class:comparison
	data-panel={first}
	bind:this={root}
>
	{#if children}
		<div class:stream={!reading.reader} class:continuous={reading.reader}>
			{@render children(inlinePicture)}
		</div>
	{/if}
	{#if !children || !reading.reader}
		<div class="picture" class:family bind:this={picture}>
			{@render chart(timeline.frame.to === first ? first : timeline.beat, comparisonStep)}
		</div>
	{/if}
</section>

<style>
	.continuous :global([data-step] + [data-step]) {
		margin-top: var(--plot-gap);
	}
	.continuous :global(.picture) {
		margin-top: var(--paragraph-gap);
	}
	.continuous :global([data-step='home'] .picture) {
		margin-top: 0;
	}
	.comparison .continuous :global(.picture) {
		margin-top: var(--intro-gap, var(--figure-gap));
	}
	.continuous :global([data-step='home'] .lead) {
		min-height: clamp(190px, 29svh, 320px);
	}
	.sequence {
		--size: clamp(340px, 56svh, 570px);
		position: relative;
	}
	.picture {
		height: var(--size);
		display: flex;
		justify-content: center;
		align-items: center;
		text-align: center;
		font: 400 1rem/1.25 var(--serif);
		background: var(--background);
	}
	.pinned {
		--room: clamp(165px, 24svh, 250px);
		--step-hold: var(--plot-gap);
		--chart-top: var(--room);
		--inset: calc(var(--chart-top) - var(--room));

		overflow: clip;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* Center the opening text and chart as one unit. Both paragraphs
	   share the chart's resting position, even if their heights differ. */
	.pinned:not([data-panel='home']) {
		--available: calc(100svh - var(--picture, var(--size)));
		--chart-top: clamp(
			var(--room),
			(var(--available) + var(--intro, var(--room))) / 2,
			var(--available) - var(--paragraph-gap)
		);
		--opening-top: max(0px, var(--chart-top) - var(--intro, var(--room)));
		/* Count the existing chapter gap toward the opening's top margin. */
		padding-top: max(0px, var(--opening-top) - var(--figure-gap));
	}
	.pinned[data-panel='update'] {
		padding-top: max(var(--figure-gap), var(--opening-top));
	}
	.pinned[data-panel='home'] {
		--room: clamp(190px, 29svh, 320px);
	}
	.pinned:is([data-panel='link'], [data-panel='update']) {
		--room: clamp(210px, 33svh, 360px);
	}
	.pinned .picture,
	.stream {
		grid-area: 1 / 1;
	}
	.pinned .picture {
		position: sticky;
		align-self: start;
		margin-top: var(--intro, var(--room));
		top: var(--chart-top);
		height: min(var(--size), max(260px, 100svh - var(--room) - 3svh));
		z-index: 1;
	}
	.pinned[data-panel='home'] .picture {
		margin-top: var(--intro, calc(100svh + var(--room)));
	}
	/* Keep the opaque sticky background covering the following paragraphs
	   while the two names arrive from the invitation. */
	.pinned[data-panel='home'] .picture :global(.paper) {
		opacity: var(--households, 1);
	}
	.pinned:global(.unfolding)
		.picture
		:global(:is([data-resident='Meena'], [data-resident='Ajay'])) {
		color: transparent;
	}
	.pinned[data-panel='home'] .picture :global([data-resident='Meena']:lang(en)) {
		font-weight: 500;
		-webkit-text-stroke: 0.028em;
	}
	.sequence:is([data-panel='groups'], [data-panel='contrast']) .picture {
		height: auto;
	}
	.pinned[data-panel='contrast'] {
		--step-hold: var(--figure-gap);
	}
	.pinned .picture::before {
		content: '';
		position: absolute;
		inset: -15px 0 100%;
		background: linear-gradient(transparent, var(--background));
		pointer-events: none;
	}
	/* Mask later paragraphs until they emerge above the picture. The
	   section clips the mask at its own end, leaving the next chapter free. */
	.pinned .picture::after {
		content: '';
		position: absolute;
		inset: 100% 0 auto;
		height: 100dvh;
		background: var(--background);
		pointer-events: none;
	}
	.stream {
		padding-bottom: var(--picture, var(--size));
	}
	.stream :global([data-step]:not(:first-child)) {
		scroll-margin-top: var(--inset);
	}
	.stream :global([data-step])::after {
		content: '';
		display: block;
		height: var(--step-hold);
	}
	/* Release the finished chart with its paragraph. Only an action that
	   continues after the paragraph arrives needs additional scroll travel. */
	.stream :global([data-step]:where(:last-child))::after {
		height: 0;
	}
	.stream :global([data-step] > *) {
		position: sticky;
		/* Let longer paragraphs reach their last line before they stick. */
		top: calc(var(--inset) + min(0px, var(--room) - var(--copy-height, var(--room))));
		min-height: var(--room);
		align-content: center;
		padding-block: var(--paragraph-gap);
	}
	/* Keep a short introduction from bringing in the next line of copy
	   while the illustration is still arriving. */
	.stream :global([data-step]:first-child) {
		min-height: calc(var(--room) + var(--step-hold));
	}
	.stream :global([data-step]:first-child:not([data-step='home']) > *) {
		top: var(--opening-top);
		min-height: 0;
		padding-block: 0 var(--intro-gap, var(--figure-gap));
	}
	/* On short screens let the first lines scroll away before pinning the rest. */
	.pinned[data-panel='contrast'] .stream :global([data-step='UP'] > p) {
		top: min(var(--opening-top), var(--chart-top) - var(--intro, var(--room)) + var(--plot-gap));
	}
	.pinned[data-panel='groups'] {
		/* Give four lines of text and the outer margins priority over the gap. */
		--intro-gap: clamp(var(--line), var(--available) - 6 * var(--line), var(--figure-gap));
	}
	.comparison .stream :global([data-step]:last-child > *) {
		min-height: 0;
		padding-block: var(--line) var(--intro-gap, var(--figure-gap));
	}
	.stream :global([data-step='home'] > *) {
		position: relative;
		padding-block: 0 var(--caption-gap);
	}
	.pinned .picture :global(.paper) {
		max-height: var(--size);
	}
	.picture :global(.paper) {
		padding: 0;
	}
	.picture :global(.scene) {
		height: 100%;
	}
	.family :global(.paper) {
		max-width: 1160px;
	}
	.picture :global(.imprint) {
		font: 500 var(--label-size) / 1.35 var(--sans);
		color: var(--grey);
	}
	.picture :global(mark) {
		background: var(--mark);
	}
	@media (prefers-reduced-motion: no-preference) {
		@media (max-width: 600px) {
			.pinned:is([data-panel='ajay'], [data-panel='update']) {
				--step-hold: clamp(120px, 19svh, 180px);
			}
		}
		.stream :global([data-step='move'])::after {
			height: clamp(180px, 26svh, 285px);
		}
		.stream :global([data-step='first'])::after,
		.stream :global([data-step='transfer'])::after {
			height: clamp(110px, 15svh, 180px);
		}
		.stream :global([data-step='letter'])::after {
			height: var(--plot-gap);
		}
		.stream :global([data-step='weddings'])::after {
			height: clamp(980px, 170svh, 1900px);
		}
		.stream :global([data-step='revision'])::after {
			height: clamp(415px, 74svh, 820px);
		}
		.stream :global([data-step='reverse'])::after {
			height: clamp(1340px, 230svh, 2540px);
		}
		.stream :global([data-step='care'])::after {
			height: clamp(180px, 31svh, 360px);
		}
	}
	.sequence[data-panel='ages'],
	.sequence[data-panel='notices'] {
		--size: clamp(485px, 58svh, 520px);
	}
	.sequence[data-panel='again'] .picture,
	.sequence[data-panel='again'] :global(.paper),
	.sequence[data-panel='again'] :global(.scene) {
		height: auto;
	}
	.sequence[data-panel='again'] :global(.scene) {
		container-type: inline-size;
	}
	.sequence[data-panel='forms'] {
		--size: clamp(460px, 57svh, 570px);
		overflow: clip;
	}
	.sequence[data-panel='ratio'] {
		--size: min(clamp(378px, 53svh, 520px), 100vw - 2 * var(--gutter) + var(--quote-gap));
	}
	.sequence[data-panel='end'] {
		--size: clamp(420px, min(74svh, 54vw), 750px);
	}
	@media (max-width: 760px) {
		.sequence[data-panel='end'] {
			--size: calc(min(102vw, 500px) + 14rem);
		}
	}
	/* Hold the quote for reading without adding a viewport of space below it. */
	.sequence[data-panel='mismatch'] {
		--room: clamp(212px, 36svh, 430px);
		--size: clamp(min(320px, 100svh - var(--room)), 52svh, 560px);
	}
	.sequence[data-panel='mismatch'] .picture {
		height: var(--size);
	}
	.sequence[data-panel='ajay'],
	.sequence[data-panel='mismatch'] {
		--intro-gap: var(--line);
	}
	.sequence[data-panel='link'],
	.sequence[data-panel='update'] {
		/* The house labels are already inset inside the drawing. */
		--intro-gap: var(--plot-gap);
		--size: clamp(260px, 31svh, 350px);
	}
	@media (max-width: 760px) and (max-aspect-ratio: 4/5) {
		.pinned:is([data-panel='home'], [data-panel='ajay']) {
			--room: clamp(190px, 29svh, 320px);
			--size: calc(100svh - var(--room) - var(--line));
		}
		/* Measure the paragraphs independently of the sticky inset so the
		   reading space can shrink again after a font or viewport change. */
		.pinned[data-panel='home'] {
			--minimum-room: clamp(190px, 29svh, 320px);
			--room: max(var(--minimum-room), var(--longest-copy, 0px));
		}
		.pinned[data-panel='home'] .stream :global([data-step]:not(:first-child) > p) {
			min-height: var(--minimum-room);
			top: max(0px, (var(--room) - var(--copy-height, var(--room))) / 2);
		}
		@media (prefers-reduced-motion: reduce) {
			/* A short paragraph still needs the full reading space above the villages. */
			.pinned[data-panel='home'] .stream :global([data-step]:not(:first-child, :last-child)) {
				min-height: calc(var(--room) + var(--step-hold));
			}
		}
	}
	@media (max-width: 760px) {
		.sequence[data-panel='link'],
		.sequence[data-panel='update'] {
			--size: clamp(260px, 42svh, 395px);
			@media (max-height: 660px) {
				--intro-gap: 1rem;
			}
		}
	}
	@media (min-width: 761px) {
		.pinned[data-panel='home'],
		.pinned[data-panel='ajay'] {
			--room: clamp(180px, 26svh, 290px);
		}
	}
	@media (max-height: 500px) {
		.pinned[data-panel='home'] {
			--size: 260px;
		}
	}
</style>
