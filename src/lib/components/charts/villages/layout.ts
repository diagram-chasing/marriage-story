import { roster } from '$data/village';
import { measureText, type Size } from '../measure.svelte';
import { moveName, pointAt } from './arrow';
import { pages } from './pages';
import { cast, packCircle } from './pack';
import { ease, mix, routes, travelSize, holdWedding, phoneCrossings, type Flight } from './routes';

const measure = measureText('500', -0.02);
const bold = measureText('600', -0.02);

export function layout(
	{ width: w, height: h }: Size,
	displayName: (name: string) => string,
	print = false,
	notesBelow = false,
	facing = false
) {
	const regular = (name: string) => measure(displayName(name));
	const widths = roster.map((name) =>
		name === 'Meena' ? bold(displayName(name)) + 0.28 : regular(name)
	);
	const [ramesh, sunita, ravi, meena, mohan, lata, ajay] = widths;
	const offsets = [
		-(sunita + 0.72) / 2,
		(ramesh + 0.72) / 2,
		-(meena + 0.72) / 2,
		(ravi + 0.72) / 2,
		-(lata + 0.72) / 2,
		(mohan + 0.72) / 2,
		(meena + 0.72) / 2
	];
	const total = ravi + meena + ajay + 0.64;
	const clearing = [
		[(ramesh + sunita) / 2 + 0.36, Math.max((ravi + meena) / 2 + 0.36, Math.min(3.9, total / 2))],
		[(mohan + lata) / 2 + 0.36, (meena + ajay) / 2 + 0.36]
	];

	const stacked = w < 540 && h >= 260;
	const base = stacked
		? Math.min(w * 0.055, h * (notesBelow ? 0.057 : 0.067), 22)
		: h < 230 && w > h
			? Math.min(w * 0.05, h * 0.12, 22)
			: w <= 715
				? Math.max(16, Math.min(w * 0.052, 28))
				: Math.min(32, w * 0.044);
	// In portrait the villages can use the full height, with the diagonal
	// offset taking up the remaining width.
	const radius = print
		? w * 0.302
		: stacked
			? Math.min(w * 0.47, h * 0.244)
			: Math.min(w * 0.239, h * 0.463);
	const focus = facing
		? Math.min(base, h * (stacked ? 0.036 : 0.052), w * (stacked ? 0.05 : 0.038))
		: Math.min(stacked ? 18 : 26, radius * (stacked ? 0.133 : 0.11));
	function centers(zoom: number) {
		if (print)
			return [
				[w * 0.222, h * 0.683],
				[w * 0.778, h * 0.317]
			];
		const t = ease(facing ? zoom / 0.65 : zoom);
		// Reserve a line below the names where the notes cannot sit alongside them.
		const middle = h / 2 + base * (stacked && !notesBelow ? 0.45 : -0.55);
		const separation = h * 0.235;
		const centerY = mix(middle, h * (facing ? 0.5 : 0.47), t);
		if (facing) {
			return stacked
				? [
						[mix(w * 0.335, w * 0.232, t), mix(middle - separation, h * 0.5, t)],
						[mix(w * 0.665, w * 0.768, t), mix(middle + separation, h * 0.5, t)]
					]
				: [
						[mix(w * 0.25, w * 0.245, t), centerY],
						[mix(w * 0.75, w * 0.755, t), centerY]
					];
		}
		return stacked
			? [
					[mix(w * 0.335, radius + 3, t), mix(middle - separation, h * 0.25, t)],
					[mix(w * 0.665, w - radius - 3, t), mix(middle + separation, h * 0.75, t)]
				]
			: [
					[w * 0.25, centerY],
					[w * 0.75, centerY]
				];
	}
	const close = centers(0);
	const meenaAtB = -(ajay + 0.72) / 2;
	const span = close[1][0] - close[0][0] + (meenaAtB - offsets[3]) * base;
	const rise = close[1][1] - close[0][1];
	return {
		facing,
		meenaAtB,
		regular,
		stacked,
		base,
		radius,
		focus,
		centers,
		span,
		rise,
		width: w,
		height: h,
		widths,
		offsets,
		clearing,
		total,
		meena,
		ajay
	};
}
type Layout = ReturnType<typeof layout>;

export function villages(view: Layout, grooms: boolean, pool: string[][], print = false) {
	const { fields, couples } = cast(pool, view.regular);
	const { radius, focus, width, height, clearing } = view;
	// Leave slightly more vertical clearance around the featured families in print.
	const padding = print ? 1 / 0.91 : 1;
	let scale: number;
	if (view.facing) scale = pages(couples, width, height, view.stacked, focus, grooms);
	else {
		const sizes = fields.map((field, i) =>
			packCircle(
				field,
				radius,
				focus * padding,
				print ? clearing[i].map((w) => w / padding) : clearing[i]
			)
		);
		scale = Math.min(...sizes);
		fields.forEach((field, i) => {
			const factor = sizes[i] / scale;
			for (const word of field) {
				word.x *= factor;
				word.y *= factor;
				word.slot *= factor;
			}
		});
	}
	const centers = view.centers(1);
	const flights = couples.map((couple, i) => {
		const from = (i + Number(grooms)) % 2;
		const src = couple[from],
			dst = couple[1 - from];
		const [cx, cy] = centers[from],
			[dx, dy] = centers[1 - from];
		// In facing villages, arrivals approach the inside edge of the pair.
		const direction = view.facing && from === 0 ? -1 : 1;
		return {
			from,
			name: src.name,
			width: src.length,
			bend: 0,
			start: Math.round((i + 2.92 + 0.16 * Math.sin(i * 7)) * 100) / 100,
			length: (view.stacked ? 1.64 : 2.94) + 0.2 * Math.sin(i * 4.7),
			x: cx + src.x * scale,
			y: cy + src.y * scale,
			endX: dx + (dst.x + (direction * (dst.slot - src.length)) / 2) * scale,
			endY: dy + dst.y * scale,
			partner: dst.name,
			partnerWidth: dst.length,
			partnerX: dx + dst.x * scale,
			beside: dx + (dst.x - (direction * (dst.slot - dst.length)) / 2) * scale
		};
	});
	if (print) flights.forEach((f, i) => holdWedding(f, i, height));
	else if (view.facing && view.stacked) phoneCrossings(flights);
	else routes(flights, scale, focus, width, height, centers, view.facing);
	return { fields: view.facing ? [] : fields, scale, flights };
}

export function family(
	view: Layout,
	zoom: number,
	progress: number,
	reverse: boolean,
	scale: number
) {
	const { widths, offsets, total, meena } = view;
	const focus = view.facing
		? mix(view.base, view.focus, ease(zoom / 0.65))
		: Math.max(scale, view.focus);
	const centers = view.centers(zoom);
	const start = centers[0][0] + offsets[3] * focus;
	const end = centers[1][0] + view.meenaAtB * focus;
	// Ease back to the village spacing as the names enter their clearings.
	const pitch = mix(1.5, 1.84, ease(zoom));
	const y = centers.map(([, cy]) => cy + (pitch * focus) / 2);
	const move =
		reverse || zoom > 0
			? { x: end, y: y[1], arrow: undefined }
			: moveName(
					{ x: start, y: y[0] },
					{ x: end, y: y[1] },
					progress,
					view.height,
					meena * focus,
					focus
				);
	const shrink = Math.min(1, 7.8 / total);
	let cursor = centers[0][0] - (total * focus * shrink) / 2;
	const people = roster.map((name, i) => {
		const house = i < 4 ? 0 : 1;
		let x = centers[house][0] + offsets[i] * focus,
			row = y[house],
			size = focus;
		if (name !== 'Ravi' && name !== 'Meena' && name !== 'Ajay') row -= pitch * focus;
		else if (reverse) {
			const shift = name === 'Ajay' ? progress : ease(progress * 1.8);
			const width = widths[i] * focus * shrink;
			x = mix(name === 'Ajay' ? centers[1][0] : x, cursor + width / 2, shift);
			row = mix(y[house], y[0], shift);
			// Ajay has to clear the names directly above him on a stacked phone.
			if (name === 'Ajay' && view.stacked) {
				const point = pointAt(
					[
						{ x: centers[1][0], y: y[1] },
						{ x: -view.width * 0.12, y: y[1] },
						{ x: view.width * 0.1, y: y[0] + (view.rise - focus * 0.99) * 0.45 },
						{ x: cursor + width / 2, y: y[0] }
					],
					progress
				);
				x = point.x;
				row = point.y;
			}
			size *= mix(1, shrink, shift);
			cursor += width + 0.32 * focus * shrink;
		} else if (name === 'Meena') {
			x = move.x;
			row = move.y;
		} else if (name === 'Ajay') x = mix(centers[1][0], x, ease((progress - 0.38) / 0.54));
		return { name, x, y: row, size };
	});
	return {
		people,
		centers,
		focus,
		arrow: move.arrow,
		handle: Math.max(48, meena * focus + 10),
		old: { x: reverse ? centers[1][0] : start, y: y[reverse ? 1 : 0] }
	};
}

export function journey(f: Flight, t: number, view: Layout, scale: number) {
	if (f.arch) {
		const { apex, inset, depth } = f.arch;
		// Both control points share a height. Solve B(0.5) for that height
		// so the arch clears both villages irrespective of the start row.
		const start = { x: f.x, y: f.y },
			end = { x: f.endX, y: f.endY };
		const top = (8 * apex - f.y - f.endY) / 6;
		const a = { x: mix(f.x, f.endX, inset), y: top };
		const b = { x: mix(f.x, f.endX, 1 - inset), y: top };
		const point = pointAt([start, a, b, end], t);
		const z = depth * 4 * t * (1 - t);
		// Split at the name so the original tapered stroke stops there.
		const c = { x: mix(start.x, a.x, t), y: mix(start.y, a.y, t) };
		const d = { x: mix(c.x, mix(a.x, b.x, t), t), y: mix(c.y, mix(a.y, b.y, t), t) };
		const arc = (u: typeof a, v: typeof a, w: typeof a) =>
			`M${f.x} ${f.y}C${u.x} ${u.y} ${v.x} ${v.y} ${w.x} ${w.y}`;
		return { ...point, k: 1, path: arc(c, d, point), z, size: 11 + z * 17 };
	}
	const vertical = view.stacked && !view.facing;
	const midX = (f.x + f.endX) / 2 + (vertical ? f.bend : 0);
	const midY = (f.y + f.endY) / 2 + (vertical ? 0 : f.bend);
	const qx = mix(f.x, midX, t),
		qy = mix(f.y, midY, t);
	const x = mix(qx, mix(midX, f.endX, t), t),
		y = mix(qy, mix(midY, f.endY, t), t);
	const k = ease(Math.min(t, 1 - t) * 5);
	return {
		x,
		y,
		k,
		z: 0,
		size: mix(scale, travelSize(view.width, scale, view.facing), k),
		path: `M${f.x} ${f.y}Q${qx} ${qy} ${x} ${y}`
	};
}
