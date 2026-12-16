import * as m from '$lib/paraglide/messages';
import { displayName, stateName } from '$data/localize';
import { pooledRates, siblingStates } from '$data/siblings';
import { names } from '$data/names';
import { percent } from '$data/percent';
import { stateNames } from './layout';

export function region(abbreviation = 'UP') {
	return siblingStates.find((s) => s.abbreviation === abbreviation)!;
}

export type RollBeat = 'siblings' | 'contrast' | 'meghalaya';

export function comparison(beat: RollBeat, choice?: string) {
	const state = beat === 'siblings' ? undefined : region(beat === 'meghalaya' ? 'ML' : choice);
	const rates = state ? [state.sisters!, state.brothers!] : pooledRates;
	const lists = state
		? stateNames(state.code, displayName)
		: names.map((pool) => pool.map(displayName));
	return {
		caption: state ? stateName(state) : m.siblings_caption(),
		sheets: [m.sisters(), m.brothers()].map((label, i) => ({
			label,
			rate: rates[i],
			value: percent(rates[i]),
			list: lists[i]
		}))
	};
}
