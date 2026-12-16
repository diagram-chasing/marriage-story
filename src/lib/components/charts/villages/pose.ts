import type { HouseholdBeat } from '$data/households';
import { householdStart, villageZoomEnd, type Frame } from '../../story/motion.ts';
import { clamp, duration, end, first, mix, status } from './routes.ts';

// Evaluate the picture at a position, independent of how the reader got there.
// The example family moves first. All the other journeys share the same clock.
export function pose(beat: HouseholdBeat, { from, to, progress: p }: Frame) {
	const entering = from !== to;
	const wide = beat === 'revision' || beat === 'weddings' || beat === 'reverse';
	let zoom = Number(wide);
	let time: number | null = wide ? (beat === 'weddings' ? duration : end) : null;
	let move = Number(beat !== 'home');
	let strike = Number(beat === 'first' || beat === 'transfer');
	let arrow = Number(beat === 'move' || beat === 'update');
	let missing = Number(beat === 'transfer');
	let notice = Number(beat === 'letter');

	if (entering && to === 'move') {
		move = p;
		arrow = 1;
	} else if (from === 'move' && to === 'first') {
		strike = clamp((p - 0.2) / 0.65);
		arrow = clamp(1 - p * 2);
	} else if (entering && (to === 'weddings' || to === 'reverse')) {
		zoom = clamp(p / villageZoomEnd);
		strike = to === 'weddings' ? 1 - zoom : 0;
		time =
			zoom < 1
				? null
				: mix(
						first.length,
						to === 'weddings' ? duration : end,
						(p - villageZoomEnd) / (1 - villageZoomEnd)
					);
	} else if (from === 'weddings' && to === 'revision') {
		time = mix(duration, end, p);
	} else if (entering && (to === 'ajay' || to === 'update')) {
		// Let the household emerge from the preceding chart before the move.
		move = clamp((p - householdStart) / (1 - householdStart));
	} else if (from === 'link' && to === 'letter') {
		notice = p;
	} else if (from === 'update' && to === 'transfer') {
		missing = clamp(p * 1.7);
		arrow = 1 - missing;
		strike = clamp((p - 0.4) / 0.6);
	}
	const event = time === null ? null : status(first, time);
	return {
		move,
		zoom,
		time,
		arrow,
		missing,
		notice,
		strike: event?.strike ?? strike,
		check: event?.check ?? 0
	};
}
