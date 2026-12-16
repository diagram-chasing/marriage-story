import { getContext, setContext } from 'svelte';

export const families = [
	[
		['Ramesh', 'Sunita'],
		['Ravi', 'Meena']
	],
	[['Mohan', 'Lata'], ['Ajay']]
];
export const roster = families.flat(2);

const key = Symbol('village');
export function setVillage(pool: string[][], spellings: Record<string, string>) {
	return setContext(key, { pool, displayName: (name: string) => spellings[name] ?? name });
}
export const getVillage = () => getContext<ReturnType<typeof setVillage>>(key);
