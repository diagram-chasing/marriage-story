import { ease, mix } from './routes.ts';

type Entry = { name: string; x: number; y: number; width: number };
export type Register = Map<string, { x: number; y: number; size: number }>;

// The old entries keep their vertical order, then their reading order
// within each line. The same 24 people can be read on either side of the story.
export function register(entries: Entry[], width: number, height: number): Register {
	const columns = width < height * 0.9 ? 3 : width < height * 1.7 ? 4 : 6;
	const ordered = [...entries].sort((a, b) => a.y - b.y || a.x - b.x);
	const rows = [];
	for (let i = 0; i < ordered.length; i += columns) {
		const row = ordered.slice(i, i + columns).sort((a, b) => a.x - b.x);
		rows.push({ row, length: row.reduce((sum, e) => sum + e.width, 0) });
	}
	const widest = Math.max(...rows.map(({ length }) => length)) + 0.85 * (columns - 1);
	const size = Math.min((width * 0.94) / widest, (height * 0.86) / (rows.length * 1.55), 48);
	const pitch = Math.min(size * 1.95, (height * 0.86) / rows.length);
	const result: Register = new Map();
	for (const [i, { row, length }] of rows.entries()) {
		const gap = (widest - length) / Math.max(1, row.length - 1);
		const y = height * 0.48 + (i - (rows.length - 1) / 2) * pitch;
		let x = (width - widest * size) / 2;
		for (const word of row) {
			result.set(word.name, { x: x + (word.width * size) / 2, y, size });
			x += (word.width + gap) * size;
		}
	}
	return result;
}

export function gather(
	entry: { x: number; y: number },
	size: number,
	to: { x: number; y: number; size: number } | undefined,
	progress: number
) {
	if (!to) return { x: entry.x, y: entry.y, size };
	const t = ease((progress - 0.14) / 0.84);
	return {
		x: mix(entry.x, to.x, t),
		y: mix(entry.y, to.y, t),
		size: mix(size * (1 - 0.34 * Math.sin(t * Math.PI)), to.size, ease((progress - 0.56) / 0.44))
	};
}
