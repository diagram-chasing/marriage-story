import { displayName } from '$data/localize';
import states from '$data/states.json';
import { names } from '$data/names';
import { measureText } from '../measure.svelte';
import { inkFraction, pools } from '../rolls/layout';
import { stateGutters, stateFaces } from './atlas';

export const roles = ['sisters', 'brothers'] as const;
const mapBold = measureText('600', -0.015);
const mapItalic = measureText('italic 400', -0.015);

export function overview() {
	const faces = stateFaces(states);
	const position = stateGutters(states);
	return roles.map((role, side) => {
		const used = new Map<string, { x: number; y: number }[]>();
		return states.map((state) => {
			const face = faces.get(state)!;
			const measureName = face % 2 ? mapItalic : mapBold;
			const pool = pools[state.code]?.[side] ?? names[side];
			const candidates = pool
				.map(displayName)
				.map((name) => ({ name, len: measureName(name) }))
				.sort((a, b) => a.len - b.len);
			const suitable = candidates.filter((n) => n.len >= 1.57);
			const options = (suitable.length ? suitable : candidates).filter(
				(n, j) => j < 8 || n.len <= 19.5 / 7.5
			);
			const words = state.slots.map(([sx, sy], rank) => {
				const { x, y, width } = position(sx, sy);
				const distance = ({ name }: { name: string }) =>
					Math.min(...(used.get(name) ?? []).map((p) => Math.hypot((x - p.x) / 2, y - p.y)));
				const { name, len } = options.reduce((best, n) =>
					distance(n) > distance(best) ? n : best
				);
				if (!used.has(name)) used.set(name, []);
				used.get(name)!.push({ x, y });
				const fraction = inkFraction(state[role] ?? 0, rank, state.slots.length);
				return { x, y, name, fraction, size: Math.min(9.8, width / len) };
			});
			return { state, face, words };
		});
	});
}
