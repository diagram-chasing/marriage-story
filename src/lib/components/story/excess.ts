import { clamp, ease, mix } from '../charts/villages/routes.ts';
import { pools, rollRows } from '../charts/rolls/layout.ts';
import { staggerGaps } from '../charts/rolls/spacing.ts';
import { names } from '../../data/names.ts';
import { createRng, shuffle } from '../../data/prng.ts';

// A single overfull line otherwise shrinks the type and opens gaps on
// every other line. Exchange names only within the same group.
function balance<T extends { len: number }>(rows: T[][]) {
	const totals = rows.map((row) => row.reduce((sum, item) => sum + item.len, 0));
	for (let pass = 0; pass < 2; pass++) {
		for (let a = 0; a < rows.length; a++) {
			for (let b = a + 1; b < rows.length; b++) {
				const left = rows[a],
					right = rows[b];
				for (const [i, word] of left.entries()) {
					for (const [j, other] of right.entries()) {
						const delta = word.len - other.len;
						const diff = totals[a] - totals[b];
						if (Math.abs(diff - 2 * delta) >= Math.abs(diff)) continue;
						[left[i], right[j]] = [other, word];
						totals[a] -= delta;
						totals[b] += delta;
						break;
					}
				}
			}
		}
	}
}

// The two rolls start with identical names. Only the actual count continues.
export function rollText(
	label: (name: string) => string,
	measure: (word: string) => number,
	width: number
) {
	const meena = label('Meena');
	const women = Object.values(pools).flatMap(([women]) => women);
	const list = [
		...new Set([...names[0], ...women].filter((name) => name.length <= 8).map(label))
	].filter((name) => name !== meena);

	// Use the same mix of names across states on the server and in the browser.
	shuffle(list, createRng(71));

	// On wider screens fit twice as many names across the page. Balance the
	// lines separately so long spellings cannot inflate either side of the gap.
	const scale = width < 265 ? 1 : 2;
	const total = 162 * scale;
	const cut = 71 * scale;
	const words = list.slice(0, total - 1);
	words.splice(cut, 0, meena);
	const gap = 0.48,
		minimumGap = 0.3;
	const items = words.map((name, order) => ({ name, order, len: measure(name) + gap }));
	const size = Math.min(21, Math.max(15, 12 + width * 0.02));
	const em = items.reduce((sum, w) => sum + w.len, 0);
	const rows = Math.min(total, Math.round((em * size) / (width + gap * size)));
	const stop = Math.round((rows * cut) / total);
	const first = rollRows(items.slice(0, cut), stop);
	const extra = rollRows(items.slice(cut), rows - stop);
	balance(first);
	balance(extra);
	const anchor = extra.findIndex((line) => line.some((w) => w.name === meena));
	extra[anchor].sort((a, b) => a.order - b.order);
	[extra[0], extra[anchor]] = [extra[anchor], extra[0]];
	const widest = Math.max(
		...[...first, ...extra].map(
			(line) => line.reduce((sum, w) => sum + (w.len - gap), 0) + minimumGap * (line.length - 1)
		)
	);
	const font = Math.min(size, width / widest);
	const print = (lines: typeof first) =>
		staggerGaps(lines, width / font, (word) => word.len - gap)
			.map((row) => row.map((w) => w.name).join(' '))
			.join('\n');
	return {
		first: print(first),
		meena,
		rest: print(extra).slice(meena.length),
		font
	};
}

// Reveal the completed lines and a fraction of the current one. The short
// return at the right margin keeps a line intact before the next begins.
export function strikePath(distance: number, lineHeight: number) {
	const position = Math.max(0, distance / lineHeight);
	const row = Math.floor(position);
	const t = clamp((position - row) / 0.92);
	const edge = mix(t, ease(t), 0.35) * 100;
	const top = row * lineHeight;
	const bottom = top + lineHeight;
	return `polygon(0 0,100% 0,100% ${top}px,${edge}% ${top}px,${edge}% ${bottom}px,0 ${bottom}px)`;
}
