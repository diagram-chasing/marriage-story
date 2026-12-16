import { observe } from './scroll';
import { clamp, ease, mix } from '../charts/villages/routes';

// The untransformed wrappers stay in the invitation. Follow the actual chart
// labels so the same transition works for stacked houses and either script.
export function unfold(mast: HTMLElement) {
	const panel = mast.closest<HTMLElement>('[data-panel="home"]')!;
	const picture = panel.querySelector<HTMLElement>('.picture')!;
	const names = Array.from(mast.querySelectorAll<HTMLElement>('[data-couple]'));
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let active = false;

	function reset() {
		if (!active) return;
		active = false;
		mast.classList.remove('departed');
		panel.classList.remove('unfolding');
		for (const name of names)
			(name.firstElementChild as HTMLElement).style.removeProperty('transform');
		for (const key of ['--invitation', '--introduction', '--households']) {
			panel.style.removeProperty(key);
		}
	}

	const stop = observe(mast, () => {
		const { top, height } = mast.getBoundingClientRect();
		const p = -top / height;
		if (motion.matches || p <= 0.08 || p >= 0.97 || height > innerHeight * 1.12) return reset();

		const travel = clamp((p - 0.16) / 0.74);
		const t = mix(travel, ease(travel), 0.25);
		const lean = 1 - ease((travel - 0.12) / 0.7);
		const transforms = names.map((name) => {
			const entry = picture.querySelector<HTMLElement>(`[data-resident="${name.dataset.couple}"]`);
			if (!entry) return;
			const from = name.getBoundingClientRect();
			const to = entry.getBoundingClientRect();
			const x = to.left - from.left + (to.width - from.width) / 2;
			const y = to.top - from.top + (to.height - from.height) / 2;
			const scale = mix(1, to.height / from.height, ease(t));
			return `translate(${x * ease(t)}px, ${y * t}px) scale(${scale}) skewX(calc(var(--slant, 0deg) * ${lean}))`;
		});
		if (transforms.includes(undefined)) return reset();
		active = true;
		mast.classList.toggle('departed', p > 0.2);
		// Keep exactly one set of letters while the other residents and the
		// highlight fade in. Exchange the labels at their shared resting pose.
		panel.classList.add('unfolding');
		const arrive = ease((p - 0.87) / 0.1);
		panel.style.setProperty('--invitation', String(1 - ease((p - 0.08) / 0.13)));
		panel.style.setProperty('--introduction', String(ease((p - 0.66) / 0.13)));
		panel.style.setProperty('--households', String(arrive));
		names.forEach((name, i) => {
			(name.firstElementChild as HTMLElement).style.transform = transforms[i]!;
		});
	});
	return () => {
		stop();
		reset();
	};
}
