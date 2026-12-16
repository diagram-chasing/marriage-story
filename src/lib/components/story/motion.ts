import type { Beat } from './timeline.svelte';

export type Frame = { from: Beat; to: Beat; progress: number };

export const villageZoomEnd = 0.16;
export const householdStart = 0.45;

export const still = (beat: Beat): Frame => ({ from: beat, to: beat, progress: 0 });

const scenes: Partial<Record<Beat, Beat>> = {
	move: 'home',
	first: 'home',
	weddings: 'home',
	revision: 'home',
	shifted: 'groups',
	reverse: 'ajay',
	twenties: 'ages',
	letter: 'link',
	transfer: 'update',
	care: 'mismatch'
};
export const sceneKey = (beat: Beat) => scenes[beat] ?? beat;
