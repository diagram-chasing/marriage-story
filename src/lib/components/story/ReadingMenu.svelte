<script lang="ts">
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import Languages from '@lucide/svelte/icons/languages';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Play from '@lucide/svelte/icons/play';
	import * as m from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { BASE_PATH } from '$lib/site';
	import { getReading } from './reading.svelte';

	const reading = getReading();
	const hi = getLocale() === 'hi';
	const other = hi ? 'en' : 'hi';
	let options: HTMLDetailsElement;
	let trigger: HTMLElement;

	function dismiss(event: Event) {
		if (options.open && !event.composedPath().includes(options)) options.open = false;
	}

	function close() {
		options.open = false;
		trigger.focus({ preventScroll: true });
	}

	function navigate(event: KeyboardEvent) {
		if (event.key === 'Escape' && options.open) close();
		if (!options.contains(document.activeElement)) return;
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		options.open = true;
		const items = options.querySelectorAll<HTMLElement>('a, button');
		const down = event.key === 'ArrowDown';
		const first = document.activeElement === trigger ? down : document.activeElement === items[1];
		items[first ? 0 : 1].focus();
	}
</script>

<svelte:window onpointerdown={dismiss} onfocusin={dismiss} onkeydown={navigate} />

<details bind:this={options}>
	<summary
		bind:this={trigger}
		class="reading-trigger"
		aria-label={m.read_options()}
		title={m.read_options()}
	>
		<SlidersHorizontal size={16} strokeWidth={1.8} aria-hidden="true" />
	</summary>
	<div class="reading-menu">
		<a
			href={(hi ? BASE_PATH : BASE_PATH + '/hi') + reading.query}
			lang={other}
			hreflang={other}
			data-sveltekit-reload
		>
			<Languages size={18} aria-hidden="true" />
			{m.switch_language()}
		</a>
		<button
			type="button"
			onclick={() => {
				close();
				reading.toggle();
			}}
		>
			{#if reading.reader}
				<Play size={18} aria-hidden="true" />
				{m.read_guided()}
			{:else}
				<BookOpen size={18} aria-hidden="true" />
				{m.read_still()}
			{/if}
		</button>
	</div>
</details>

<style>
	details {
		grid-area: 1 / 3;
		justify-self: end;
		position: relative;
	}
	summary {
		display: grid;
		place-items: center;
		cursor: pointer;
		width: 44px;
		height: 44px;
		border: 7px solid transparent;
		background: var(--mulberry) padding-box;
		color: var(--invitation-gold);
		border-radius: 50%;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	details[open] summary,
	summary:focus-visible {
		outline: 1px solid var(--mulberry);
		outline-offset: -5px;
	}
	.reading-menu {
		position: absolute;
		bottom: calc(100% + 3px);
		right: 0;
		z-index: 10;
		padding: 4px;
		width: max-content;
		max-width: calc(100vw - 2 * clamp(24px, 4vw, 80px));
		background: var(--invitation-gold);
		color: var(--mulberry);
		border: 1px solid currentColor;
		box-shadow: 2px 2px var(--mulberry);
		font: 500 1rem/1.4 var(--serif);
	}
	a,
	button {
		display: flex;
		align-items: center;
		gap: 0.7em;
		width: 100%;
		padding: 8px 12px;
		min-height: 44px;
		cursor: pointer;
		text-align: left;
	}
	:is(a, button):is(:hover, :focus-visible) {
		background: var(--pink);
		outline-offset: -2px;
	}
	a[lang='en'] {
		font-family: 'PT Serif Wordmark', serif;
	}
</style>
