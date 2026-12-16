export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(value: number) {
	const t = clamp(value);
	return t * t * (3 - 2 * t);
}
export const duration = 28.5;
export const end = 35;
export const first = { start: 0, length: 2.85 };
export type Flight = {
	name: string;
	from: number;
	start: number;
	length: number;
	x: number;
	y: number;
	endX: number;
	endY: number;
	width: number;
	bend: number;
	arch?: { apex: number; inset: number; depth: number };
};
export function status(person: typeof first, time: number, checkOnArrival = false) {
	const progress = ease((time - person.start) / person.length);
	if (checkOnArrival) {
		const arrived = Number(progress === 1);
		return { progress, check: arrived, strike: arrived };
	}
	const check = ease((time - duration) / 2);
	const strike = ease((time - duration - 2 - (person.start / 26) * 3.9) / 0.5);
	return { progress, check, strike };
}

export function travelSize(width: number, scale: number, facing: boolean) {
	return facing ? Math.max(scale * 1.25, width < 640 ? 17 : 24) : width < 640 ? 14 : 18;
}

// On phones opposite journeys share neighbouring rows. Start the return
// direction halfway down the roll so the two names can cross directly.
export function phoneCrossings(plan: Pick<Flight, 'start'>[]) {
	const returning = plan.filter((_, i) => i % 2 === 1);
	const starts = returning.map((flight) => flight.start);
	const offset = Math.floor(starts.length / 2);
	for (const [i, flight] of returning.entries()) {
		flight.start = starts[(i + offset) % starts.length];
	}
}

// Choose a single bend before departure. Sample the whole path against
// the two featured families and earlier flights, never steer mid-flight.
export function routes(
	plan: Flight[],
	scale: number,
	focus: number,
	width: number,
	height: number,
	centers: number[][],
	facing = false
) {
	const diagonal = centers[0][1] !== centers[1][1];
	const extent = diagonal ? width : height;
	const size = travelSize(width, scale, facing);
	const flights: Flight[] = [];
	function sample(f: Flight, t: number, bend: number) {
		const k = ease(Math.min(t, 1 - t) * 5);
		const font = mix(scale, size, k);
		const offset = 2 * t * (1 - t) * bend;
		return {
			x: mix(f.x, f.endX, t) + (diagonal ? offset : 0),
			y: mix(f.y, f.endY, t) + (diagonal ? 0 : offset),
			rx: ((f.width + 0.36) * font) / 2 + 2,
			ry: font * 0.6 + 2
		};
	}
	for (const flight of plan) {
		const { start, length, from } = flight;
		const samples = [];
		for (let i = 1; i < 32; i++) {
			const time = start + (length * i) / 32;
			const others = [];
			for (const f of flights) {
				const t = status(f, time).progress;
				if (t > 0 && t < 1) others.push(sample(f, t, f.bend));
			}
			samples.push({ t: ease(i / 32), others });
		}
		const preferred = facing ? (from ? 1 : -1) * extent * 0.21 : 0;
		let best = Infinity;
		for (let i = 0; i <= 24; i++) {
			const bend = ((from ? 1 : -1) * (i % 2 ? -1 : 1) * Math.ceil(i / 2) * extent) / 14;
			let cost = Math.abs(bend - preferred) / extent;
			for (const { t, others } of samples) {
				const p = sample(flight, t, bend);
				if (p.y < p.ry || p.y > height - p.ry || p.x < p.rx || p.x > width - p.rx) cost += 100;
				for (const [cx, cy] of centers) {
					if (Math.abs(p.x - cx) < focus * 3.9 + p.rx && Math.abs(p.y - cy) < focus * 1.6 + p.ry)
						cost += 2;
				}
				for (const q of others) {
					if (Math.abs(q.x - p.x) < q.rx + p.rx && Math.abs(q.y - p.y) < q.ry + p.ry) cost += 1;
				}
				if (cost >= best) break;
			}
			if (cost < best) {
				best = cost;
				flight.bend = bend;
			}
			if (best < (facing ? 0.04 : 1)) break;
		}
		flights.push(flight);
	}
	return flights;
}

// Select pairs from weddings.ts whose endpoints flank the two families.
// The outer arch rises nearly vertically. The inner ones leave at an angle.
// Apex is the height of the middle of the curve, measured from the top.
const portraitFlights = new Map<number, { apex: number; inset: number; depth: number; t: number }>([
	[0, { apex: 0.22, inset: 0.08, depth: 0.83, t: 0.525 }],
	[3, { apex: 0.35, inset: 0.05, depth: 0.45, t: 0.59 }],
	[15, { apex: 0.752, inset: -0.01, depth: 0.82, t: 0.435 }],
	[20, { apex: 0.63, inset: 0.18, depth: 0.37, t: 0.51 }]
]);

export function holdWedding(f: Flight, i: number, height: number) {
	const route = portraitFlights.get(i);
	f.length = 1;
	f.start = route ? -route.t : i < 13 ? -1 : 0;
	if (route) {
		f.arch = { apex: height * route.apex, depth: route.depth, inset: route.inset };
	}
}
