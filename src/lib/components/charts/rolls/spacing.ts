// All distances are in em. Keep each row's names, width and start/end
// positions intact. Only the order inside the line can change.
export function staggerGaps<T>(lines: T[][], width: number, measure: (word: T) => number) {
	type Gap = { center: number; radius: number };
	let above: Gap[] = [];
	let earlier: Gap[] = [];

	return lines.map((line) => {
		if (line.length < 2) {
			earlier = above;
			above = [];
			return line;
		}
		const words = line.map((item) => ({ item, size: measure(item) }));
		const space = (width - words.reduce((sum, word) => sum + word.size, 0)) / (words.length - 1);
		function gaps() {
			let x = 0;
			return words.slice(0, -1).map(({ size }) => {
				x += size + space;
				return { center: x - space / 2, radius: space / 2 };
			});
		}
		function cost() {
			let penalty = 0;
			for (const gap of gaps()) {
				for (const prev of above) {
					const offset = gap.center - prev.center;
					const overlap = gap.radius + prev.radius - Math.abs(offset);
					if (overlap > 0) penalty += overlap;
					// Penalise a third gap continuing the same vertical or diagonal channel.
					if (Math.abs(offset) > 0.85) continue;
					for (const before of earlier) {
						const drift = Math.abs(prev.center - offset - before.center);
						penalty += 2 * Math.max(0, gap.radius + before.radius - drift);
					}
				}
			}
			return penalty;
		}
		// A pair of passes is enough for the short lines on these rolls.
		// The first line stays in its original order (including Meena).
		let best = cost();
		for (let pass = 0; pass < 2 && best > 0; pass++) {
			for (let a = 0; a < words.length - 1; a++) {
				for (let b = a + 1; b < words.length; b++) {
					[words[a], words[b]] = [words[b], words[a]];
					const next = cost();
					if (next < best) best = next;
					else [words[a], words[b]] = [words[b], words[a]];
				}
			}
		}
		earlier = above;
		above = gaps();
		return words.map((w) => w.item);
	});
}
