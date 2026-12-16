import { displayName } from '$data/localize';
import type { ages, AgeBeat } from '$data/ages';
import { names } from '$data/names';
import { measureText } from './measure.svelte';

const regular = measureText('600', -0.015);
const italic = measureText('italic 500', -0.015);

// Set a line of names to the rate's exact measure. Choose whole names
// near that width, leaving the spaces to take up the small remainder.
export function bandRows(
	chart: (typeof ages)[AgeBeat],
	beat: AgeBeat,
	width: number,
	size: number,
	limit: number
) {
	const measure = beat === 'notices' ? italic : regular;
	const pools = names.map((pool) =>
		pool.map(displayName).map((name) => ({ name, length: measure(name), last: -10 }))
	);
	return chart.rows.map(({ left, right }, i) =>
		[left, right].map((rate, k) => {
			const pool = pools[k];
			const target = (width * rate) / limit / size;
			let room = target;
			const words: string[] = [];
			let length = 0;
			while (room > 0) {
				// Aim for a full last word, or leave room for another.
				const ideal = room < 3.7 ? room : room / Math.round(room / 2.85) - 0.24;
				let score = Infinity;
				let best;
				for (const candidate of pool) {
					if (words.includes(candidate.name)) continue;
					const spare = room - candidate.length;
					if (words.length && spare < -0.16) continue;
					const cost =
						Math.abs(candidate.length - ideal) +
						(spare > 0.22 && spare < 1.75 ? spare : 0) +
						Math.max(0, 4 - (i - candidate.last)) * 0.15;
					if (cost < score) {
						best = candidate;
						score = cost;
					}
				}
				if (!best) break;
				words.push(best.name);
				best.last = i;
				length += best.length;
				room -= best.length;
				if (room < 1.75) break;
				room -= 0.32;
			}
			const fitted = target / (length + Math.max(0, words.length - 1) * 0.32);
			return { rate, ink: words, font: size * Math.min(1.08, fitted || 1) };
		})
	);
}
