import { neighbours } from '../../../data/names.ts';
import { createRng } from '../../../data/prng.ts';
import { roster } from '../../../data/village.ts';
import { pairs } from '../../../data/weddings.ts';

export interface Word {
	name: string;
	length: number;
	x: number;
	y: number;
	partner?: Word;
	slot: number;
}
type Run = { x: number; y: number; w: number; start: number; end: number; width: number };

function neighbourhood(side: number) {
	const pick = createRng(1067 + side),
		place = createRng(713);
	const sizes = Array.from({ length: 44 }, (_, i) => [2, 3, 5, 6][i % 4]);
	sizes.push(...Array(6 - side).fill(3), ...Array(38 + side).fill(4));
	return Array.from({ length: 88 }, () => {
		const count = sizes.splice(Math.floor(place() * sizes.length), 1)[0];
		const names = new Set<string>();
		while (names.size < count) names.add(neighbours[Math.floor(pick() * neighbours.length)]);
		return [...names];
	});
}

// Assign names once, then reverse the same couples when the custom changes.
export function cast(pools: string[][], measure: (name: string) => number) {
	const fields = [neighbourhood(0), neighbourhood(1)];
	const used = new Set(roster);
	for (const [i, ids] of pairs.entries()) {
		const homes = ids.map((id, side) => fields[side][id]);
		for (const role of [0, 1]) {
			const name = pools[role].find((n) => !used.has(n) && homes.every((h) => !h.includes(n)));
			if (!name) throw new Error('Insufficient names in the wedding pool');
			const home = homes[(i + role) % 2];
			home[home.length - 1] = name;
			used.add(name);
		}
	}
	const homes = fields.map((field) =>
		field.map((home) =>
			home.map((name): Word => ({ name, x: 0, y: 0, length: measure(name), slot: 0 }))
		)
	);
	const couples = pairs.map((ids) => {
		const couple = ids.map((id, side) => homes[side][id].at(-1)!);
		for (const [i, word] of couple.entries()) {
			word.partner = couple[1 - i];
			// Reserve a single slot for either two arrivals or one enlarged old entry.
			word.slot = Math.max(word.length + word.partner.length + 0.6, word.length * 1.8 + 0.5);
		}
		return couple;
	});
	return { fields: homes.map((field) => field.flat()), couples };
}

export function packCircle(field: Word[], radius: number, focus: number, halfWidths: number[]) {
	const words = field.map((line) => ({ line, length: line.slot || line.length }));
	function addRun(x: number, y: number, w: number) {
		runs.push({ x, y, w, start: 0, end: 0, width: 0 });
	}
	const runs: Run[] = [];
	const count = 35;
	for (let i = 0; i < count; i++) {
		const y = radius * ((2 * i + 1) / count - 1);
		const edge = Math.sqrt(radius ** 2 - y ** 2);
		// A rounded clearing follows the two lines of display type. Ease
		// between their widths at the waist, then taper past the outer ink.
		const t = Math.max(0, Math.min(1, 0.5 + y / (1.84 * focus)));
		const half = halfWidths[0] * (1 - t) + halfWidths[1] * t;
		const height = Math.abs(y) / focus;
		const taper = height / 2.78;
		if (taper < 1) {
			const gap = focus * (half + 1.32) * Math.sqrt(1 - taper * taper);
			addRun(-edge, y, edge - gap);
			addRun(gap, y, edge - gap);
		} else addRun(-edge, y, 2 * edge);
	}
	// Find one common point size using the actual glyph widths.
	function wrap(size: number) {
		let i = 0;
		for (const [index, run] of runs.entries()) {
			let width = 0;
			run.start = i;
			// Leave enough words to set the last baselines of the circle.
			const remaining = runs.length - index - 1;
			while (i < words.length - remaining) {
				const next = width + (i === run.start ? 0 : 0.45) + words[i].length;
				if (next * size > run.w) break;
				width = next;
				i++;
			}
			run.end = i;
			run.width = width;
		}
		return i === words.length;
	}
	let lo = 0,
		hi = radius / 18;
	for (let i = 0; i < 16; i++) {
		const mid = (lo + hi) / 2;
		if (wrap(mid)) lo = mid;
		else hi = mid;
	}
	wrap(lo);

	for (const run of runs) {
		const n = run.end - run.start;
		const extra = (run.w / lo - run.width) / Math.max(n, 1);
		let x = run.x / lo + extra / 2;
		for (let i = run.start; i < run.end; i++) {
			const { line, length } = words[i];
			line.x = x + length / 2;
			line.y = run.y / lo;
			x += length + 0.45 + extra;
		}
	}
	return lo;
}
