<script lang="ts">
	import { getReading } from './reading.svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { bold, measure } from '$charts/measure.svelte';
	import { inkFraction } from '$charts/rolls/layout';
	import { whenNear } from './scroll';
	import { justify } from './justify';
	let {
		list,
		rate,
		shifted = rate,
		sequential = false,
		sibling,
		compact = false,
		print = false
	}: {
		list: string[];
		rate: number;
		shifted?: number;
		sequential?: boolean;
		sibling?: string;
		compact?: boolean;
		print?: boolean;
	} = $props();
	const reading = getReading();
	let view: SVGSVGElement;
	let prepared = $state(false);
	let inView = $state(false);
	let visible = $derived(print || reading.reader || prefersReducedMotion.current || inView);
	let rows = $derived(print ? 20 : compact ? 5 : 10);
	let words = $derived(
		prepared || print
			? justify(list, (name) => (name === sibling ? bold(name) : measure(name)), rows, sibling)
			: []
	);

	$effect(() => {
		if (!prepared || visible) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.intersectionRatio >= 0.12) inView = true;
			},
			{ threshold: 0.12 }
		);
		observer.observe(view);
		return () => observer.disconnect();
	});
</script>

<svg
	viewBox={`0 0 360 ${rows * 31 + 12}`}
	aria-hidden="true"
	bind:this={view}
	{@attach whenNear(() => (prepared = true))}
	class:sequential={sequential && !print}
>
	{#each words as w, i (i)}
		{@const part = visible ? inkFraction(rate, i, words.length) : 0}
		{@const accentShare = visible ? inkFraction(shifted, i, words.length) : 0}
		<g transform={'translate(' + w.x + ' ' + w.y + ')'} font-size={w.size}>
			<g
				class:sibling={w.name === sibling}
				style:--delay={sequential && part > 0 ? Math.min(i * 14, 112) + 'ms' : null}
			>
				<text class:removed={part > 0}>{w.name}</text>
				<text class="accent" style:clip-path={'inset(-15% ' + 100 * (1 - accentShare) + '% -15% 0)'}
					>{w.name}</text
				>
				<rect
					x="-1"
					y="-.345em"
					width={w.width + 2}
					height=".12em"
					class:accent={accentShare > 0}
					style:transform={'scaleX(' + part + ')'}
				/>
			</g>
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
		fill: var(--roll-ink);
		font-family: var(--serif);
		letter-spacing: normal;
		user-select: none;
	}
	.removed {
		fill: var(--ink);
	}
	.sibling {
		font-weight: 600;
		fill: var(--pink);
	}
	.accent {
		fill: var(--vio);
	}
	@media (prefers-reduced-motion: no-preference) {
		.accent {
			transition: clip-path 180ms ease-out;
		}
		rect {
			transition: transform 180ms ease-out;
		}
		.sequential :is(text.accent, rect) {
			transition-delay: var(--delay, 0ms);
		}
	}
</style>
