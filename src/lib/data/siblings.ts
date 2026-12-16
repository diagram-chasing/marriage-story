import states from './states.json';

export const siblingStates = states.filter(
	(state) => state.sisters !== undefined && state.brothers !== undefined
);

export { siblings as pooledRates } from './figures.json';
