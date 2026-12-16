import localPools from '../../../data/pools.json' with { type: 'json' };
import { createRng, shuffle } from '../../../data/prng.ts';
export const pools: Record<string, string[][]> = localPools;
export function inkFraction(percent: number, index: number, count = 100) {
	return Math.max(0, Math.min(1, (percent * count) / 100 - index));
}
// Deal every local name once before repeating. Use the same shuffle on
// return, with small changes in order on subsequent passes through the pool.
export function stateNames(code: string, label: (name: string) => string = (name) => name) {
	const rand = createRng(parseInt(code, 36));
	return pools[code].map((pool) => {
		if (!pool.length) throw new Error(`Missing names for ${code}`);
		const sheet: string[] = [];
		while (sheet.length < 100) sheet.push(...shuffle(pool.slice(), rand));
		return sheet.slice(0, 100).map(label);
	});
}

// Balance the widest words first. Keep repeats separated even after
// reflow. Ties start from different rows to avoid repeating groups.
export function rollRows<T extends { name: string; len: number; order: number }>(
	items: T[],
	rows: number
): T[][] {
	const lines: T[][] = Array.from({ length: rows }, () => []);
	const widths = lines.map(() => 0);
	const placed = new Map<string, number[]>();
	const spacing = Math.max(2, Math.floor(rows / 5));
	for (const item of items.slice().sort((a, b) => b.len - a.len)) {
		const prior = placed.get(item.name) || [];
		let best = Infinity,
			index = 0;
		for (let i = 0; i < rows; i++) {
			const j = (i + item.order * 7) % rows;
			const distance = Math.min(...prior.map((k) => Math.abs(j - k)));
			const cost =
				widths[j] + Math.max(0, spacing - distance) * item.len + (distance < 2 ? 1000 : 0);
			if (cost < best) {
				best = cost;
				index = j;
			}
		}
		lines[index].push(item);
		widths[index] += item.len;
		prior.push(index);
		placed.set(item.name, prior);
	}
	return lines.map((line) => line.sort((a, b) => a.order - b.order));
}
