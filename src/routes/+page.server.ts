import { getLocale } from '$lib/paraglide/runtime';
import { story } from '$lib/site';
import { neighbours } from '$data/names';
import { roster } from '$data/village';
import { displayName } from '$data/localize';
import { weddingPool } from '$data/weddings';

export function load() {
	const spellings: Record<string, string> = {};
	if (getLocale() === 'hi') {
		const authors = story.authors.map(({ name }) => name);
		for (const name of [...authors, ...roster, ...neighbours, ...weddingPool.flat()]) {
			spellings[name] = displayName(name);
		}
	}
	return { pool: weddingPool, spellings };
}
