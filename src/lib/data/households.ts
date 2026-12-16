import * as m from '$lib/paraglide/messages';
export const houseIds = [m.house_a, m.house_b] as const;
export const houses = {
	home: [m.family_home, m.family_home_desc],
	move: [m.family_move, m.family_move_desc],
	first: [m.family_check, m.family_first_desc],
	weddings: [m.family_weddings, m.family_weddings_desc],
	revision: [m.family_check, m.family_revision_desc],
	ajay: [m.family_ajay, m.family_ajay_desc],
	reverse: [m.family_reverse, m.family_reverse_desc],
	link: [m.family_link, m.family_link_desc],
	letter: [m.family_link, m.family_letter_desc],
	update: [m.family_update, m.family_update_desc],
	transfer: [m.family_transfer, m.family_transfer_desc]
} as const;
export type HouseholdBeat = keyof typeof houses;
export const labels: Partial<Record<HouseholdBeat, Array<(() => string) | null>>> = {
	move: [m.still_listed, null],
	first: [null, m.off_roll],
	ajay: [null, m.still_listed],
	link: [m.ravi_listed, m.meena_listed],
	letter: [m.ravi_matched, m.meena_notice],
	update: [null, m.meena_here],
	transfer: [null, m.missing_meena]
};

export const fields = [m.relative, m.house, m.village];
export const entries = [
	[m.ramesh_father, houseIds[0], m.her_parents],
	[m.ajay_husband, houseIds[1], m.ajays]
];
