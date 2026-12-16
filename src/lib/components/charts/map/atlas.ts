export interface Region {
	code: string;
	name: string;
	slots: number[][];
	sisters?: number;
	brothers?: number;
}
interface Row {
	block: { dy: number; pull: number };
	previous?: Row;
	x: number;
	y: number;
	half: number;
	initial: number;
}
// Keep the order of names and the silhouette of the atlas. Set each
// state's rows as a compact block, with leading and word spacing tighter
// inside a block than the space between states.
export function stateGutters(atlas: Region[]) {
	const step = 21.5,
		leading = 10.5,
		wordWidth = 19.5,
		wordHeight = 9.5,
		gap = 9.5;
	const rows: Row[] = [],
		placements = new Map<number, { row: Row; offset: number }>();
	const key = (x: number, y: number) => y * 1000 + x;
	for (const state of atlas) {
		const byY = new Map<number, number[]>();
		const cx = state.slots.reduce((sum, [x]) => sum + x, 0) / state.slots.length;
		for (const [x, y] of state.slots) {
			if (!byY.has(y)) byY.set(y, []);
			byY.get(y)!.push(x);
		}
		const lines = [...byY].sort(([a], [b]) => a - b);
		const cy = (lines[0][0] + lines.at(-1)![0]) / 2;
		const block = { dy: 0, pull: state.slots.length === 1 ? 0.24 : 0.08 };
		let previous: Row | undefined;
		for (const [j, [y, xs]] of lines.entries()) {
			xs.sort((a, b) => a - b);
			const center = (xs[0] + xs.at(-1)!) / 2;
			const row: Row = {
				initial: 0,
				block,
				previous,
				x: cx + (center - cx) * 0.78,
				y: cy + leading * (j - (lines.length - 1) / 2),
				half: ((xs.length - 1) * step) / 2
			};
			row.initial = row.x;
			rows.push(row);
			previous = row;
			xs.forEach((x, i) => placements.set(key(x, y), { row, offset: i * step - row.half }));
		}
	}
	// Move rows sideways and whole blocks vertically. A single baseline
	// per row keeps the lettering steady across both maps.
	const pairs: [Row, Row, number][] = [];
	for (const [i, a] of rows.entries()) {
		for (const b of rows.slice(i + 1)) {
			if (
				a.block === b.block ||
				Math.abs(a.y - b.y) > 65 ||
				Math.abs(a.x - b.x) > a.half + b.half + 90
			)
				continue;
			pairs.push([a, b, a.half + b.half + wordWidth + gap]);
		}
	}
	// First pull blocks back toward the atlas after displacing them.
	// Then relax only spacing, so the last pass leaves a clean gutter.
	for (let k = 0; k < 160; k++) {
		if (k < 80) {
			for (const row of rows) {
				row.x += (row.initial - row.x) * row.block.pull;
				if (!row.previous) row.block.dy *= 1 - row.block.pull;
			}
		}
		for (const [a, b, minX] of pairs) {
			const dx = b.x - a.x,
				dy = b.y + b.block.dy - a.y - a.block.dy;
			const pushX = minX - Math.abs(dx),
				pushY = wordHeight + gap - Math.abs(dy);
			if (pushX <= 0 || pushY <= 0) continue;
			// A horizontal adjustment affects just one row. A vertical
			// adjustment moves every line of the two states.
			if (pushX < pushY * 2.5) {
				const delta = (dx < 0 ? -1 : 1) * pushX * 0.5;
				a.x -= delta;
				b.x += delta;
			} else {
				const delta = (dy < 0 ? -1 : 1) * pushY * 0.5;
				a.block.dy -= delta;
				b.block.dy += delta;
			}
		}
		for (const row of rows) {
			const a = row.previous;
			if (!a) continue;
			const dx = a.x - row.x;
			const push = Math.abs(dx) - a.half - row.half - 12;
			if (push <= 0) continue;
			const delta = Math.sign(dx) * push * 0.5;
			row.x += delta;
			a.x -= delta;
		}
	}
	return (x: number, y: number) => {
		const { row, offset } = placements.get(key(x, y))!;
		return { x: row.x + offset, y: row.y + row.block.dy, width: wordWidth };
	};
}

// Give neighbours contrasting type, prioritising the longest shared edges.
// Both maps use the same assignment, independent of the removal rates.
export function stateFaces(atlas: Region[]) {
	const grid = new Map<number, Region>();
	const neighbors = new Map<Region, Map<Region, number>>();
	for (const state of atlas) {
		neighbors.set(state, new Map());
		for (const [x, y] of state.slots) grid.set(x + 1000 * y, state);
	}
	for (const [key, state] of grid) {
		const links = neighbors.get(state)!;
		for (const [dx, dy] of [
			[26, 0],
			[-26, 0],
			[13, 12],
			[-13, 12],
			[13, -12],
			[-13, -12]
		]) {
			const other = grid.get(key + dx + 1000 * dy);
			if (other && state !== other) links.set(other, 1 + (links.get(other) || 0));
		}
	}
	const order = atlas
		.slice()
		.sort(
			(a, b) => neighbors.get(b)!.size - neighbors.get(a)!.size || b.slots.length - a.slots.length
		);
	const faces = new Map<Region, number>();
	for (const state of order) {
		const costs = [0, 0, 0, 0];
		for (const [other, length] of neighbors.get(state)!) {
			if (!faces.has(other)) continue;
			const face = faces.get(other)!;
			for (let i = 0; i < 4; i++) {
				if (i === face) costs[i] += 100;
				if (i % 2 === face % 2) costs[i] += length * 2;
				if (i < 2 === face < 2) costs[i] += length;
			}
		}
		faces.set(state, costs.indexOf(Math.min(...costs)));
	}
	return faces;
}
