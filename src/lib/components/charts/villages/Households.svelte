<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { getVillage } from '$data/village';
	import { moveName } from './arrow';
	import { register, gather } from './register';
	import { pose } from './pose';
	import { sceneKey } from '$lib/components/story/motion';
	import { houses, type HouseholdBeat } from '$data/households';
	import { getTimeline } from '$lib/components/story/timeline.svelte';
	import type { Size } from '../measure.svelte';
	import { layout, villages, family } from './layout';
	import { clamp, ease, mix } from './routes';
	import HouseLabel from './HouseLabel.svelte';
	import Weddings from './Weddings.svelte';

	const { displayName, pool } = getVillage();
	let {
		beat,
		width,
		height,
		print = false
	}: Size & { print?: boolean; beat: HouseholdBeat } = $props();
	const timeline = getTimeline();
	const arrowId = $props.id();
	let poseNow = $derived(pose(beat, timeline.frame));
	let { zoom, move: progress, time, strike } = $derived(poseNow);
	let captions = $derived.by(() => {
		const { from, to, progress: p } = timeline.frame;
		// Keep the destination caption clear of Meena's path into House B.
		if (to === 'update' && from !== to)
			return [{ key: beat, opacity: ease((progress - 0.94) / 0.06) }];
		if (from === to || sceneKey(from) !== sceneKey(to)) return [{ key: beat, opacity: 1 }];
		return [
			{ key: from as HouseholdBeat, opacity: clamp(1.9 - 4 * p) },
			{ key: to as HouseholdBeat, opacity: clamp(4 * p - 2.1) }
		];
	});
	const linking = $derived(sceneKey(beat) === 'link');
	const notesBelow = $derived(linking || sceneKey(beat) === 'update');
	let view = $derived(
		layout(
			{ width, height },
			displayName,
			print && beat === 'revision',
			notesBelow,
			timeline.facing
		)
	);
	let reverse = $derived(beat === 'ajay' || beat === 'reverse');
	// The older-roll comparison follows Ravi in A. Elsewhere the note
	// follows Meena, or Ajay's centered entry in the reverse example.
	const anchors = $derived([
		linking ? view.offsets[2] : view.offsets[3],
		reverse ? 0 : view.meenaAtB
	]);
	let scene = $derived(villages(view, reverse, pool, print));
	let scale = $derived(
		!zoom
			? view.base
			: view.facing
				? scene.scale
				: view.base * Math.pow(scene.scale / view.base, zoom)
	);

	let frame = $derived(family(view, zoom, progress, reverse, scale));
	// For a still of Ajay's move, follow the household arc from the other end.
	let returnArc = $derived(print && beat === 'ajay');
	let arrow = $derived.by(() => {
		if (!returnArc) return poseNow.arrow && frame.arrow;
		const ajay = frame.people.find((person) => person.name === 'Ajay')!;
		return moveName(ajay, frame.old, 1, height, view.widths[6] * ajay.size, ajay.size).arrow;
	});
	let appeared = $derived(ease((progress - 0.14) / 0.32));

	let mover = $derived(reverse ? 'Ajay' : 'Meena');
	const collect = $derived(timeline.gather);
	const remaining = $derived(1 - ease(collect / 0.32));
	const collecting = $derived(collect > 0);
	const roll = $derived.by(() => {
		if (!collecting) return;
		const featured = { ...frame.old, name: mover, width: reverse ? view.ajay + 0.48 : view.meena };
		return register([...scene.flights, featured], width, height);
	});
	const old = $derived(gather(frame.old, frame.focus, roll?.get(mover), collect));

	function position({ x, y }: { x: number; y: number }, size = view.base) {
		return `translate(${x}px,${y}px) translate(-50%,-50%) scale(${size / view.base})`;
	}
</script>

<section
	aria-label={view.facing && beat === 'weddings' ? m.family_pairs() : houses[beat][0]()}
	class:stacked={view.stacked}
	style:font-size={view.base + 'px'}
>
	{#if zoom > 0}
		<!-- In print, the first half have arrived and their old entries are crossed out. -->
		<Weddings
			{view}
			{scene}
			{roll}
			{collect}
			{remaining}
			{zoom}
			{print}
			time={print ? 0 : time}
			{scale}
			centers={frame.centers}
		/>
	{/if}
	{#if arrow}
		<svg
			aria-hidden="true"
			width="100%"
			height="100%"
			opacity={arrow.opacity * (returnArc ? 1 : poseNow.arrow)}
		>
			<defs>
				<marker
					id={arrowId}
					viewBox="0 0 12 10"
					refX="9"
					refY="5"
					orient="auto-start-reverse"
					markerWidth="8"
					markerHeight="6.67"
				>
					<path d="M0 0 L12 5 L0 10 Z" fill="var(--route)" stroke="none" />
				</marker>
			</defs>
			<path
				d={arrow.path}
				marker-start={returnArc ? `url(#${arrowId})` : undefined}
				marker-end={returnArc ? undefined : `url(#${arrowId})`}
			/>
		</svg>
	{/if}
	{#if beat !== 'link' && beat !== 'letter'}
		<div
			class="mark old roll-name"
			class:shifted={!!strike}
			aria-hidden="true"
			style:--strike={strike}
			style:opacity={appeared *
				mix(0.78, 1, Math.max(poseNow.check, poseNow.missing)) *
				(beat === 'update' || beat === 'transfer' ? poseNow.missing : 1)}
			style:transform={position(old, old.size)}
		>
			{displayName(mover)}
		</div>
	{/if}
	{#if zoom < 0.25}
		{#each frame.centers as [x, y], i (i)}
			{@const anchor = anchors[i]}
			<div
				class="place"
				style:opacity={(1 - ease(zoom * 4)) *
					(i === 1 && view.stacked && reverse ? ease((progress - 0.6) / 0.3) : 1)}
				style:transform={position({ x, y })}
			>
				<HouseLabel
					index={i}
					{beat}
					{captions}
					side={view.stacked && !notesBelow}
					{anchor}
					edge={reverse ? view.ajay / 2 + 0.14 : Math.abs(anchor) + view.meena / 2}
					{returnArc}
				/>
			</div>
		{/each}
	{/if}
	{#each frame.people as person (person.name)}
		{@const notified = person.name === 'Meena' && poseNow.notice > 0}
		<div
			class="mark"
			data-resident={person.name}
			class:mover={person.name === mover}
			class:roll-name={person.name === mover}
			style:opacity={remaining * (person.name === 'Meena' ? 1 - poseNow.missing : 1)}
			class:notified
			aria-hidden="true"
			style:transform={position(person, person.size)}
		>
			{displayName(person.name)}
			{#if notified}
				<span class="highlight" style:--reveal={ease((poseNow.notice - 0.12) / 0.55)}
					>{displayName(person.name)}</span
				>
			{/if}
		</div>
	{/each}
	<div class="sr-only" aria-live="polite">{houses[beat][1]()}</div>
</section>

<style>
	section {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	svg,
	.mark,
	.place {
		position: absolute;
		top: 0;
		left: 0;
	}
	svg {
		stroke: var(--route);
		fill: none;
		stroke-linejoin: round;
		stroke-linecap: round;
		stroke-width: clamp(1.35px, 0.052em, 1.7px);
	}
	.mark {
		font: 500 1em/1.2 var(--serif);
		letter-spacing: -0.02em;
		white-space: nowrap;
	}
	.mover {
		background: var(--name-highlight);
		color: var(--mulberry);
	}
	.old {
		color: var(--grey);
		text-decoration: underline dotted var(--ink) 2px;
		text-underline-offset: 0.18em;
	}
	.notified {
		background: none;
		color: var(--ink);
	}
	/* Pull the block down to the underline used by the notice chart that follows. */
	.highlight {
		position: absolute;
		inset: 0;
		padding: inherit;
		border-radius: inherit;
		background: var(--name-highlight);
		color: var(--mulberry);
		clip-path: inset(calc(89% * var(--reveal)) 0 0);
	}
	.place {
		width: 45%;
	}
	.stacked .place {
		width: 67%;
	}
</style>
