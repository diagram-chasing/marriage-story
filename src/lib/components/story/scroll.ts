import type { Beat } from './timeline.svelte';
import { householdStart, still, type Frame } from './motion.ts';
import { clamp } from '../charts/villages/routes.ts';

// Track the next paragraph because the picture itself stops moving when
// pinned. Both households should be visible before somebody changes houses.
export function arrival(
	top: number,
	room: number,
	gap: number,
	viewport: number,
	picture: number,
	stacked: boolean
) {
	const visible = viewport - picture * (stacked ? 0.84 : 0.65);
	const end = room + gap * 0.2;
	const travel = Math.max(110, visible + gap - end);
	const moved = clamp((end - top + travel) / travel);
	return householdStart + (1 - householdStart) * moved;
}

// The paragraph moves first, then rests for 'hold' pixels. Leave the names
// in place until the first lines explaining the change are in view.
export function passage(step: string, top: number, room: number, hold: number, reduced: boolean) {
	if (reduced || hold <= 0) return { distance: (room * 0.93 - top) / (room * 0.83), gather: 0 };
	// Let most of the paragraph clear the picture before the names move.
	const start = room * (step === 'weddings' || step === 'reverse' ? 0.15 : 0.42);
	if (step === 'revision' || step === 'reverse') {
		// In the reverse example the journey and check share one paragraph.
		// Finish the last strike, pause, then collect the old entries.
		const checkEnd = step === 'reverse' ? 0.78 : 0.3;
		const collectStart = step === 'reverse' ? 0.81 : 0.42;
		return {
			distance: (start - top) / (start + checkEnd * hold),
			gather: clamp((-top / hold - collectStart) / (step === 'reverse' ? 0.15 : 0.51))
		};
	}
	// Spend the extra village scroll on crossings and keep the pause after arrival short.
	const finish = step === 'weddings' ? 0.9 : 0.82;
	return { distance: (start - top) / (start + hold * finish), gather: 0 };
}

export function position(steps: Beat[], distances: number[], reduce: boolean): Frame {
	let from = steps[0];
	for (const [i, progress] of distances.entries()) {
		const to = steps[i + 1];
		if (progress <= 0) break;
		if (progress < 1) return reduce ? still(progress < 0.5 ? from : to) : { from, to, progress };
		from = to;
	}
	return still(from);
}

// Leave space for the illustration in the prerendered page. Prepare it once,
// ahead of the reader, and keep its controls and selection when scrolling back.
export function whenNear(prepare: () => void) {
	return (node: Element) => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				prepare();
			},
			{ rootMargin: '150% 0px' }
		);
		observer.observe(node);
		return () => observer.disconnect();
	};
}

// Read layout at most once per paint, and only close to the viewport.
export function observe(root: HTMLElement, update: () => void) {
	let pending = 0;
	let active = false;
	const request = () => {
		if (!pending)
			pending = requestAnimationFrame(() => {
				pending = 0;
				update();
			});
	};
	const resize = new ResizeObserver(request);
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	function stop() {
		window.removeEventListener('scroll', request);
		window.removeEventListener('resize', request);
		motion.removeEventListener('change', request);
		resize.disconnect();
	}
	const observer = new IntersectionObserver(
		(entries) => {
			const { isIntersecting } = entries[entries.length - 1];
			if (active === isIntersecting) return;
			active = isIntersecting;
			if (active) {
				window.addEventListener('scroll', request, { passive: true });
				window.addEventListener('resize', request);
				motion.addEventListener('change', request);
				resize.observe(root);
			} else {
				stop();
			}
			request();
		},
		{ rootMargin: '100% 0px' }
	);
	observer.observe(root);
	return () => {
		stop();
		observer.disconnect();
		cancelAnimationFrame(pending);
	};
}
