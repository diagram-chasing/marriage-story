import { getContext, setContext, onMount, tick } from 'svelte';
import { SvelteURL } from 'svelte/reactivity';
import { page } from '$app/state';
import { replaceState } from '$app/navigation';

const storageKey = 'marriage-story:view';
type View = 'reader' | 'guided';
const key = Symbol('reading');
export const getReading = () => getContext<ReturnType<typeof setupReading>>(key);

function preference(value: string | null) {
	return value === 'reader' || value === 'guided' ? value : null;
}

function savedView() {
	try {
		return preference(localStorage.getItem(storageKey));
	} catch {
		return null;
	}
}

// The prose nodes survive a layout change. A pinned picture can cover the next
// paragraph, so only consider lines above its top edge in a guided passage.
function readingPlace(article: HTMLElement) {
	const focus = innerHeight * 0.25;
	let nearest: HTMLElement | undefined;
	let distance = Infinity;
	for (const text of article.querySelectorAll<HTMLElement>(
		'[data-step] p:not(.mast p, figure p, .roll p), .chapter > p, #excess > p, #household > p, #household figure, #sources p'
	)) {
		const { top, bottom } = text.getBoundingClientRect();
		const mask = text.closest('.pinned')?.querySelector('.picture');
		if (mask && top >= mask.getBoundingClientRect().top) continue;
		const gap = Math.max(top - focus, focus - bottom, 0);
		if (gap < distance) {
			distance = gap;
			nearest = text;
		}
	}
	if (!nearest) return;
	const anchor = nearest;
	const offset = Math.max(16, Math.min(focus, anchor.getBoundingClientRect().top));
	return () => {
		const step = anchor.closest<HTMLElement>('.pinned [data-step]');
		let delta = anchor.getBoundingClientRect().top - offset;
		if (step && step.dataset.step !== 'home') {
			const inset = parseFloat(getComputedStyle(step).scrollMarginTop);
			const hold = step.offsetHeight - step.firstElementChild!.getBoundingClientRect().height;
			// Land on the completed illustration, beyond its transition.
			delta = step.getBoundingClientRect().top - inset + (step.matches(':first-child') ? 0 : hold);
		}
		window.scrollBy({ top: delta, behavior: 'instant' });
	};
}

export function setupReading(article: () => HTMLElement) {
	const reading = $state({ reader: false });
	let explicit = $state<View | null>(null);

	async function show(reader: boolean) {
		if (reading.reader === reader) return;
		const root = article();
		const restore =
			root.querySelector('.mast')!.getBoundingClientRect().bottom <= 0
				? readingPlace(root)
				: undefined;
		reading.reader = reader;
		await tick();
		if (restore) {
			restore();
			// ResizeObserver measures the guided panels after the first layout.
			requestAnimationFrame(() => requestAnimationFrame(restore));
		}
	}

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		explicit = page.url.searchParams.get('view') === 'reader' ? 'reader' : savedView();
		const sync = () => show(explicit ? explicit === 'reader' : motion.matches);
		sync();
		motion.addEventListener('change', sync);
		return () => motion.removeEventListener('change', sync);
	});

	function toggle() {
		explicit = reading.reader ? 'guided' : 'reader';
		const url = new SvelteURL(page.url);
		if (explicit === 'reader') url.searchParams.set('view', 'reader');
		else url.searchParams.delete('view');
		replaceState(url, page.state);
		try {
			localStorage.setItem(storageKey, explicit);
		} catch {
			// The URL still carries the choice if storage is unavailable.
		}
		show(explicit === 'reader');
	}

	return setContext(key, {
		get reader() {
			return reading.reader;
		},
		get query() {
			return explicit === 'reader' ? '?view=reader' : '';
		},
		toggle
	});
}
