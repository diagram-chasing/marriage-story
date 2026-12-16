import { getLocale } from '$lib/paraglide/runtime';
import names from './names.hi.json';
import states from './states.hi.json';

const spellings: Record<string, string> = names;
const regions: Record<string, string> = states;

// Keep data keys and animation identities stable. Measure the displayed spelling.
export function displayName(name: string) {
	return getLocale() === 'hi' ? (spellings[name] ?? name) : name;
}
export function stateName({ name }: { name: string }) {
	return getLocale() === 'hi' ? (regions[name] ?? name) : name;
}
