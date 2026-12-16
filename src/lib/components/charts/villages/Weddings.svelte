<script lang="ts">
	import { getVillage } from '$data/village';
	import { gather, type Register } from './register';
	import { journey, type layout, type villages } from './layout';
	import { clamp, ease, mix, status } from './routes';
	const { displayName } = getVillage();
	// Widen the line and its clearance together over the first third of the route.
	const taper = Array.from({ length: 12 }, (_, i) => ({
		offset: -3 * i,
		dash: i === 11 ? '100' : '3 100',
		width: (i + 1) / 12
	}));
	let {
		view,
		roll,
		collect,
		remaining,
		print = false,
		scene,
		zoom,
		time,
		scale,
		centers
	}: {
		print?: boolean;
		roll: Register | undefined;
		collect: number;
		remaining: number;
		view: ReturnType<typeof layout>;
		scene: ReturnType<typeof villages>;
		zoom: number;
		time: number | null;
		scale: number;
		centers: number[][];
	} = $props();

	// Reveal whole names around each family, feathering the rim as the village comes into view.
	let radius = $derived(Math.min(view.radius, centers[0][0], view.height - centers[1][1]) / scale);
	let feather = $derived(radius * mix(0.24, 0.015, ease((zoom - 0.72) / 0.28)));

	let playing = $derived(time !== null || view.facing);
	// Old entries may be on consecutive baselines, including Hindi vowel marks.
	const phone = $derived(view.facing && view.stacked);
	const checkedSize = $derived(view.facing ? scale * 1.09 : scale * 1.75);
	function revealRow(y: number) {
		const distance = Math.abs(y / view.height - 0.5) / 0.46;
		return ease((zoom - 0.36 - 0.28 * distance) / 0.36);
	}
	// Show a single journey at a time, alternating directions. The remaining
	// pairs appear in place, keeping every original registration visible.
	let events = $derived(
		scene.flights.map((f, i) => {
			const featured = !view.facing || print || i % 5 === 0;
			const route = view.facing && !print && featured ? { ...f, start: 3 + i, length: 4.5 } : f;
			return { ...route, featured, ...status(route, time ?? 0, print) };
		})
	);
	let travelers = $derived(
		events
			.filter((f) => f.featured && f.progress > 0 && f.progress < 1)
			.map((f) => ({ f, point: journey(f, f.progress, view, scale) }))
	);

	// Take a whole name out of view as another passes over it, so the
	// moving highlight never leaves half a word sticking out at its edge.
	function clearance(x: number, y: number, width: number, partner?: string) {
		if (!view.facing) return 1;
		let opacity = 1;
		for (const { f, point } of travelers) {
			if (partner === f.name) continue;
			const dx = Math.abs(x - point.x) - (width + f.width * point.size) / 2;
			const dy = Math.abs(y - point.y) - (scale + point.size) / 2;
			opacity = Math.min(opacity, ease(Math.max(dx, dy) / (scale * 0.52)));
		}
		return opacity;
	}
</script>

<svg aria-hidden="true" width="100%" height="100%">
	{#each scene.fields as field, i (i)}
		<g
			transform={'translate(' + centers[i].join(' ') + ') scale(' + scale + ')'}
			opacity={print ? 0.56 : remaining * clamp(zoom * 5) * (0.52 + 0.24 * zoom)}
		>
			{#each field as word, j (j)}
				{#if !word.partner || !playing}
					{@const distance = Math.hypot(Math.abs(word.x) + word.length / 2, word.y)}
					<text
						x={word.x}
						y={word.y}
						opacity={playing ? 1 : ease((radius * 1.015 - distance) / feather)}
						>{displayName(word.name)}</text
					>
				{/if}
			{/each}
		</g>
	{/each}
	{#if playing}
		{#each events as f (f.name)}
			{@const reveal = view.facing ? revealRow(f.y) : 1}
			{@const old = gather(f, mix(scale, checkedSize, f.check), roll?.get(f.name), collect)}
			{@const partnerX = f.featured
				? mix(f.partnerX, f.beside, ease((f.progress - 0.56) / 0.44))
				: f.beside}
			{@const arrival = f.featured ? Number(f.progress === 1) : f.progress}
			{@const visible = clearance(old.x, old.y, f.width * old.size)}
			<text
				x={partnerX}
				y={f.endY}
				font-size={scale}
				opacity={0.76 *
					remaining *
					(view.facing
						? revealRow(f.endY) * clearance(partnerX, f.endY, f.partnerWidth * scale, f.name)
						: 1)}>{displayName(f.partner)}</text
			>
			<g
				transform={'translate(' + old.x + ' ' + old.y + ') scale(' + old.size + ')'}
				opacity={visible * reveal * mix(mix(0.76, phone ? 0.5 : 0.62, f.progress), 1, f.check)}
				class:struck={!!f.strike}
			>
				<text>{displayName(f.name)}</text>
				{#if f.strike}<rect
						x={-(f.width + 0.53) / 2}
						y={-mix(view.facing ? 0.06 : 0.115, 0.05, collect)}
						width={(f.width + 0.53) * f.strike}
						height={mix(view.facing ? 0.12 : 0.23, 0.1, collect)}
					/>{/if}
			</g>
			{#if arrival}
				<g
					opacity={arrival * remaining * clearance(f.endX, f.endY, f.width * scale)}
					transform={'translate(' + f.endX + ' ' + f.endY + ') scale(' + scale + ')'}
				>
					<rect
						fill="var(--name-highlight)"
						opacity={f.featured
							? 1 - (phone ? 1 : 0.48) * ease(((time ?? 0) - f.start - f.length) / 1.3)
							: phone
								? 0
								: 0.52}
						x={-f.width / 2 - 0.1}
						y="-.575"
						width={f.width + 0.2}
						height="1.15"
					/>
					<text>{displayName(f.name)}</text>
				</g>
			{/if}
		{/each}
		<!-- A short horizontal trail would look like a strike through the old entry. -->
		{#each phone ? [] : travelers as { f, point } (f.name)}
			<g fill="none" stroke-linecap="round" opacity={point.k * (view.facing ? 0.6 : 1)}>
				{#each [4.5, 1.8] as width, i (width)}
					<g stroke={i === 0 ? 'var(--background)' : 'var(--route)'}>
						{#each taper as part (part.offset)}
							<path
								d={point.path}
								pathLength="100"
								stroke-dasharray={part.dash}
								stroke-dashoffset={part.offset}
								stroke-width={width * part.width * (view.facing ? 0.68 : 1 + point.z * 0.8)}
							/>
						{/each}
					</g>
				{/each}
			</g>
		{/each}
		{#each travelers as { f, point } (f.name)}
			<g transform={'translate(' + point.x + ' ' + point.y + ') scale(' + point.size + ')'}>
				{#if point.z}
					<rect
						x={-f.width / 2 - 0.16 + point.z * 0.09}
						y={-0.6 + point.z * 0.14}
						width={f.width + 0.32}
						height="1.2"
						fill="var(--route)"
						opacity=".55"
					/>
				{/if}
				<rect
					x={-f.width / 2 - 0.16}
					y="-.6"
					width={f.width + 0.32}
					height="1.2"
					stroke="var(--background)"
					stroke-width={point.z ? 0 : (point.k * 4) / point.size}
					paint-order="stroke"
					fill="var(--name-highlight)"
				/>
				<text>{displayName(f.name)}</text>
			</g>
		{/each}
	{/if}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		pointer-events: none;
		font: 500 1px var(--serif);
		text-anchor: middle;
		fill: var(--ink);
	}
	text {
		letter-spacing: -0.02em;
		dominant-baseline: central;
	}
	.struck {
		fill: var(--vio);
	}
	rect + text {
		fill: var(--mulberry);
	}
</style>
