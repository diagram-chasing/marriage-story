import type { Word } from './pack.ts';

export function pages(
	couples: Word[][],
	width: number,
	height: number,
	stacked: boolean,
	focus: number,
	grooms: boolean
) {
	const sides = [0, 1].map((side) => {
		const staying: Word[] = [];
		const leaving: Word[] = [];
		for (const [i, pair] of couples.entries()) {
			const word = pair[side];
			const moving = (i + Number(grooms)) % 2 === side;
			word.slot = moving ? word.length * 1.09 : word.length + word.partner!.length + 0.55;
			(moving ? leaving : staying).push(word);
		}
		return { staying, leaving };
	});

	if (stacked) {
		// Two narrow rolls, one per village. Interleave the old registrations
		// with the couples so that each village reads as one continuous column.
		const clearance = focus * 1.95;
		const compact = height < 430;
		const pitch = (height * 0.94 - 2 * clearance) / (compact ? 18 : 24);
		const rows = sides.map(({ staying, leaving }) => {
			const lines: Word[][] = [];
			for (let i = 0; i < 12; i += 2) {
				lines.push([staying[i]], leaving.slice(i, i + (compact ? 2 : 1)));
				if (staying[i + 1]) lines.push([staying[i + 1]]);
				if (!compact && leaving[i + 1]) lines.push([leaving[i + 1]]);
			}
			return lines;
		});
		const length = (line: Word[]) =>
			line.reduce((w, word) => w + word.slot, 0) + (line.length - 1) * 0.7;
		const widest = Math.max(...rows.flat().map(length));
		const scale = Math.min((width * 0.415) / widest, pitch * 0.79, 17);
		for (const lines of rows) {
			for (const [i, line] of lines.entries()) {
				const offset = i - (compact ? 8.5 : 11.5);
				let x = -length(line) / 2;
				for (const word of line) {
					word.x = x + word.slot / 2;
					word.y = (Math.sign(offset) * clearance + offset * pitch) / scale;
					x += word.slot + 0.7;
				}
			}
		}
		return scale;
	}

	// On desktop the couples occupy the outer column of each village.
	const single = Math.max(...sides.flatMap(({ leaving }) => leaving.map((w) => w.slot)));
	const pair = Math.max(...sides.flatMap(({ staying }) => staying.map((w) => w.slot)));
	const clearance = focus * 2.05;
	const pitch = (height * 0.85 - 2 * clearance) / 12;
	const span = width * 0.35;
	const scale = Math.min(span / (pair + single + 2), pitch * 0.68, 24);
	const gutter = span / scale - pair - single;
	for (const [side, { staying, leaving }] of sides.entries()) {
		for (const [words, moving] of [
			[staying, false],
			[leaving, true]
		] as const) {
			for (const [rank, word] of words.entries()) {
				const offset = ((rank * 5 + (moving ? 5 : 4)) % 12) - 5.5;
				word.x =
					(side === 0 ? 1 : -1) * (moving ? pair / 2 + gutter / 4 : -(single / 2 + gutter / 4));
				word.y = (Math.sign(offset) * clearance + offset * pitch) / scale;
			}
		}
	}
	return scale;
}
