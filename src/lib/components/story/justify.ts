import { staggerGaps } from '../charts/rolls/spacing.ts';

// Balance the ink in each row first. Then justify with word spacing only,
// so changing the removal rate never changes the type or its position.
export function justify(
	list: string[],
	measure: (name: string) => number,
	count: number,
	sibling?: string
) {
	const rows = Array.from({ length: count }, () => ({
		length: 0,
		words: [] as { name: string; length: number; index: number }[]
	}));
	const names = list
		.slice(0, count * 5)
		.map((name, index) => ({ name, index, length: measure(name) }));
	names.sort((a, b) => b.length - a.length);
	// Reserve the end of the first line for Meena or Ravi. The fifth
	// name falls between the two strike totals on the 50-name rolls.
	const anchor = names.findIndex((word) => word.name === sibling);
	if (anchor >= 0) {
		const [word] = names.splice(anchor, 1);
		rows[0].words.push({ ...word, index: list.length });
		rows[0].length = word.length;
	}
	for (const name of names) {
		const candidates = rows.filter((r) => r.words.length < 5);
		const cost = (row: (typeof rows)[number]) =>
			row.length + (row.words.some((w) => w.name === name.name) ? 100 : 0);
		const row = candidates.reduce((a, b) => (cost(a) <= cost(b) ? a : b));
		row.words.push(name);
		row.length += name.length;
	}
	const size = Math.min(25, 360 / (Math.max(...rows.map((r) => r.length)) + 1.3));
	const lines = rows.map((row) => row.words.sort((a, b) => a.index - b.index));
	const spaced = staggerGaps(lines, 360 / size, (word) => word.length);
	return spaced.flatMap((words, line) => {
		const gap = (360 - size * rows[line].length) / 4;
		let x = 0;
		return words.map(({ name, length }) => {
			const width = length * size;
			const word = { name, x, y: line * 31 + 34, width, size };
			x += width + gap;
			return word;
		});
	});
}
