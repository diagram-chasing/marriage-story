import * as m from '$lib/paraglide/messages';
import figures from './figures.json';

export const ages = {
	ages: {
		rows: figures.removed,
		focus: 6,
		labels: [m.women, m.men],
		caption: m.up_draft
	},
	twenties: {
		rows: figures.removed,
		focus: 2,
		labels: [m.women, m.men],
		caption: m.up_draft
	},
	notices: {
		rows: figures.notices,
		focus: 3,
		labels: [m.women, m.men],
		caption: () => m.up_notices({ count: 357 })
	}
};

export type AgeBeat = keyof typeof ages;
export const isAgeBeat = (beat: string): beat is AgeBeat => Object.hasOwn(ages, beat);
