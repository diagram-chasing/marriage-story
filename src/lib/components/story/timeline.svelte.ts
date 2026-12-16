import { still } from './motion';
import { getContext, setContext } from 'svelte';
import type { HouseholdBeat } from '$data/households';
import type { AgeBeat } from '$data/ages';

export type Beat =
	| HouseholdBeat
	| AgeBeat
	| 'groups'
	| 'shifted'
	| 'siblings'
	| 'contrast'
	| 'meghalaya'
	| 'ratio'
	| 'again'
	| 'welfare'
	| 'forms'
	| 'mismatch'
	| 'care'
	| 'end';

const defaults: Partial<Record<Beat, string>> = {
	contrast: 'UP',
	shifted: 'shift',
	ratio: 'under'
};

const key = Symbol('timeline');
export const getTimeline = () => getContext<Timeline>(key);

export class Timeline {
	frame = $state.raw(still('home'));
	gather = $state(0);
	facing = false;
	beat = $derived(this.frame.progress < 0.5 ? this.frame.from : this.frame.to);
	choices = $state<Partial<Record<Beat, string>>>({});
	selectedState = $state('');

	constructor() {
		setContext(key, this);
	}
	selected(beat: Beat) {
		return this.choices[beat] ?? defaults[beat];
	}
	choose(value: string, beat = this.beat) {
		this.choices[beat] = this.choices[beat] === value && !defaults[beat] ? undefined : value;
	}
}
