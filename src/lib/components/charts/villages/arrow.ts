import { ease, mix } from './routes.ts';

type Point = { x: number; y: number };
type Move = Point & { arrow?: { path: string; opacity: number } };

export function pointAt([a, b, c, d]: [Point, Point, Point, Point], t: number): Point {
	const u = 1 - t;
	function cubic(start: number, a: number, b: number, end: number) {
		return u ** 3 * start + 3 * u * u * t * a + 3 * u * t * t * b + t ** 3 * end;
	}
	return { x: cubic(a.x, b.x, c.x, d.x), y: cubic(a.y, b.y, c.y, d.y) };
}

// Solve for the circle through both label edges and the deepest point of the bow.
// Work along the chord so the same arc can turn left on a phone or down on desktop.
function arc(a: Point, b: Point, depth: number) {
	const dx = b.x - a.x,
		dy = b.y - a.y;
	const chord = Math.hypot(dx, dy);
	const radius = chord ** 2 / (8 * depth) + depth / 2;
	function at(t: number) {
		const drop = Math.sqrt(radius ** 2 - (chord * (t - 0.5)) ** 2) - (radius - depth);
		return { x: a.x + dx * t - (dy * drop) / chord, y: a.y + dy * t + (dx * drop) / chord };
	}
	function arrow(t: number) {
		const tip = at(t);
		const length = Math.hypot(tip.x - a.x, tip.y - a.y);
		if (length <= 13) return;
		return {
			path: `M${a.x} ${a.y} A${radius} ${radius} 0 0 0 ${tip.x} ${tip.y}`,
			opacity: ease((length - 13) / 18)
		};
	}
	return { at, arrow };
}

export function moveName(
	start: Point,
	end: Point,
	t: number,
	height: number,
	labelWidth: number,
	size: number
): Move {
	if (!t) return start;
	const gap = Math.max(7, size * 0.45);
	const rx = labelWidth / 2 + gap;
	const ry = size * 0.6 + gap;
	const rise = end.y - start.y;
	const target = { x: end.x - rx, y: end.y };
	if (!rise) {
		const tail = { x: start.x + rx, y: start.y };
		const span = target.x - tail.x;
		const x = mix(start.x, end.x, t);
		const depth = Math.min(span * 0.215, (height - start.y - size * 0.6) * 0.8);
		if (depth <= 0) return { x, y: start.y };
		const route = arc(tail, target, depth);
		return { x, y: route.at(t).y, arrow: route.arrow(Math.max(0, (x - rx - tail.x) / span)) };
	}

	// The moving label needs to leave vertically to clear Ravi and land horizontally
	// under Mohan. The trailing arrow takes the open margin between the houses.
	const tail = { x: start.x - size * 0.75, y: start.y + ry };
	const route = arc(tail, target, Math.min((rise - ry) * 0.385, tail.x - rx));
	const turn = route.at(0.5);
	const point =
		t < 0.5
			? pointAt(
					[
						start,
						{ x: start.x + size * 0.4, y: start.y + rise * 0.29 },
						{ x: turn.x, y: turn.y - rise * 0.31 },
						turn
					],
					t * 2
				)
			: pointAt(
					[turn, { x: turn.x, y: turn.y + rise * 0.31 }, { x: turn.x + size, y: end.y }, end],
					t * 2 - 1
				);
	if (point.y - ry <= tail.y) return point;
	if (t === 1) return { ...point, arrow: route.arrow(1) };
	// Find the last part of the arc above or left of the highlight.
	let lo = 0,
		hi = 1;
	for (let i = 0; i < 13; i++) {
		const mid = (lo + hi) / 2;
		const p = route.at(mid);
		if (p.y <= point.y - ry || (t > 0.5 && p.x <= point.x - rx)) lo = mid;
		else hi = mid;
	}
	return { ...point, arrow: route.arrow(lo) };
}
