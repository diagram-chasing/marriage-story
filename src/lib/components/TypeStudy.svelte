<script lang="ts">
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { BASE_PATH } from '$lib/site';
	import './type-study.css';

	const editions = {
		original: 'Original',
		serif: 'Serif',
		hybrid: 'Mixed',
		sans: 'Sans'
	};
	const faces = { source: 'Source Sans 3', public: 'Public Sans', plex: 'IBM Plex Sans' };
	const sections = {
		families: 'The couple',
		siblings: 'Siblings',
		excess: 'The gap',
		states: 'States',
		map: 'Map',
		address: 'Paperwork',
		household: 'Four families',
		kolkata: 'Khusnuda Bibi',
		sources: 'Sources'
	};
	const hi = document.documentElement.lang === 'hi';
	let type = $state(page.url.searchParams.get('type') || 'original');
	let face = $state(page.url.searchParams.get('face') || 'source');
	const sans = $derived(type === 'hybrid' || type === 'sans');
	let expanded = $state(true);

	// Track the flow of the article, not a sticky paragraph or chart.
	function readingAnchor() {
		const blocks = document.querySelectorAll(
			'.edition [data-step], .edition .chapter > p, #excess, #household > *, #sources'
		);
		const line = innerHeight * 0.24;
		return Array.from(blocks).findLast((el) => el.getBoundingClientRect().top <= line);
	}

	const article = document.querySelector<HTMLElement>('.edition')!;
	let initialTarget = document.getElementById(location.hash.slice(1));
	onDestroy(() => {
		delete article.dataset.type;
		delete article.dataset.face;
	});

	$effect(() => {
		const anchor = readingAnchor();
		const top = anchor?.getBoundingClientRect().top ?? 0;
		article.dataset.type = type;
		article.dataset.face = face;

		// Wait for the new face and the panel's ResizeObserver before correcting the scroll.
		const start = scrollY;
		let frame = requestAnimationFrame(async () => {
			await document.fonts.ready;
			if (!active) return;
			frame = requestAnimationFrame(() => {
				frame = requestAnimationFrame(() => {
					if (initialTarget) {
						initialTarget.scrollIntoView({ behavior: 'instant' });
						initialTarget = null;
					} else if (anchor && scrollY === start) {
						scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' });
					}
				});
			});
		});
		let active = true;
		return () => {
			active = false;
			cancelAnimationFrame(frame);
		};
	});

	function choose(key: string, value: string) {
		if (key === 'type') type = value;
		else face = value;
		const url = new URL(location.href);
		url.searchParams.set(key, value);
		replaceState(url, page.state);
	}

	function shortcut(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey || event.target instanceof HTMLSelectElement)
			return;
		const edition = Object.keys(editions)[Number(event.key) - 1];
		if (edition) choose('type', edition);
		if (event.key === 'Escape') expanded = !expanded;
	}
</script>

<svelte:window onkeydown={shortcut} />

<nav aria-label="Typography preview" lang="en">
	<button aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
		{expanded ? 'Hide' : 'Type'}
	</button>
	{#if expanded}
		{#each Object.entries(editions) as [key, label], i (key)}
			<button
				aria-pressed={type === key}
				title={label + ' (' + (i + 1) + ')'}
				onclick={() => choose('type', key)}>{label}</button
			>
		{/each}
		<div>
			{#if hi}
				<span
					>{type === 'original' ? 'Default' : type === 'serif' ? 'Noto Serif' : 'Noto Sans'}</span
				>
			{:else if sans}
				<select
					aria-label="Sans serif"
					value={face}
					onchange={(event) => choose('face', event.currentTarget.value)}
				>
					{#each Object.entries(faces) as [key, name] (key)}
						<option value={key}>{name}</option>
					{/each}
				</select>
			{:else}
				<span>{type === 'serif' ? 'Newsreader' : 'PT Serif'}</span>
			{/if}
			<select
				aria-label="Jump to section"
				onchange={(event) => {
					const select = event.currentTarget;
					location.hash = select.value;
					select.selectedIndex = 0;
				}}
			>
				<option value="" disabled selected>Jump to</option>
				{#each Object.entries(sections) as [id, label] (id)}
					<option value={id}>{label}</option>
				{/each}
			</select>
			<a
				data-sveltekit-reload
				href={BASE_PATH + (hi ? '/' : '/hi/') + '?type=' + type + '&face=' + face + page.url.hash}
				>{hi ? 'EN' : 'हिन्दी'}</a
			>
		</div>
	{/if}
</nav>

<style>
	nav {
		position: fixed;
		z-index: 100;
		bottom: max(0.75rem, env(safe-area-inset-bottom));
		left: 0.75rem;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		max-width: min(19rem, 100vw - 1.5rem);
		padding: 0 0.35rem;
		background: var(--mulberry);
		color: var(--pink);
		font: 500 0.875rem/1 var(--sans);
		box-shadow: 0 0 0 1px var(--roll-ink);
	}
	button,
	a,
	select,
	span {
		padding: 0 0.45rem;
		min-height: 2.5rem;
		display: inline-flex;
		align-items: center;
	}
	button[aria-pressed='true'],
	button:hover,
	a:hover {
		color: var(--invitation-gold);
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}
	div {
		display: flex;
		width: 100%;
		justify-content: space-between;
		color: var(--ink);
	}
	select {
		max-width: 7.9rem;
		cursor: pointer;
		background: var(--mulberry);
	}
	select:last-of-type {
		width: 5.5rem;
	}
	@media (max-width: 760px) {
		nav:has([aria-expanded='false']) {
			left: 0;
			padding: 0;
			writing-mode: vertical-rl;
			font-size: 0.75rem;
		}
		button[aria-expanded='false'] {
			padding: 0.5rem 0.15rem;
			justify-content: center;
		}
	}
</style>
