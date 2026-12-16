<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { houseIds, labels, type HouseholdBeat } from '$data/households';

	let {
		index,
		beat,
		captions,
		side = false,
		anchor = 0,
		edge = 0,
		returnArc = false
	}: {
		index: number;
		beat: HouseholdBeat;
		captions: { key: HouseholdBeat; opacity: number }[];
		side?: boolean;
		anchor?: number;
		edge?: number;
		returnArc?: boolean;
	} = $props();
</script>

<span class="house-frame">
	<b>{m.house_label({ id: houseIds[index]() })}</b>
</span>
{#each captions as { key, opacity } (key)}
	{@const note = labels[key]?.[index]}
	{#if note}
		<em
			class:notice={key === 'letter' && index === 1}
			class:side
			class:left={index === 1 && !returnArc}
			class:outside={returnArc}
			aria-hidden={key !== beat}
			style:opacity
			style:--edge={edge + 'em'}
			style:--anchor={anchor + 'em'}
		>
			<span>{note()}</span>
		</em>
	{/if}
{/each}

<style>
	.house-frame {
		position: absolute;
		left: 50%;
		top: -2.33em;
		translate: -50% 0;
		width: min(9.6em, 100%);
		height: 4.1em;
		border: 1px solid color-mix(in srgb, var(--grey) 72%, transparent);
		color: var(--grey);
	}
	.house-frame b {
		position: absolute;
		left: 50%;
		top: -1px;
		translate: -50% -50%;
		background: var(--background);
		padding: 0.2em 1em;
		border: 1px solid color-mix(in srgb, currentColor 72%, transparent);
		white-space: nowrap;
		font: 600 clamp(12px, 0.6em, 17px) / 1.2 var(--sans);
	}
	.house-frame:lang(en) b {
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}
	em {
		position: absolute;
		top: 1.92em;
		left: calc(50% + var(--anchor));
		translate: -50% 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.26em;
		/* Keep the note centered on its name, even beside the edge of a small screen. */
		width: calc(100% - 2 * abs(var(--anchor)));
		text-align: center;
		text-wrap: balance;
		color: var(--route);
	}
	em:not(.side)::before {
		content: '';
		height: clamp(8px, 3.5cqh, 1em);
		border-left: 2px dotted currentColor;
	}
	em span {
		display: block;
		font: italic 400 clamp(14px, 0.85em, 24px) / 1.16 var(--serif);
		letter-spacing: -0.015em;
	}
	@container (width >= 540px) {
		em span {
			font-size: min(0.85em, 3.5cqw, 24px);
		}
	}
	em:lang(hi) span {
		font-style: normal;
		font-weight: 600;
		letter-spacing: normal;
	}
	em.notice {
		color: var(--vio);
	}
	.side {
		--start: calc(min(4.8em, 50%) + 0.25em);
		top: 0.75em;
		left: calc(50% + var(--start));
		width: calc(97% - var(--start));
		translate: 0 -50%;
		flex-direction: row;
		gap: 0.32em;
		text-align: left;
	}
	.side.outside {
		--start: calc(var(--edge) + 0.4em);
		width: calc(50% - var(--start));
	}
	.side.left {
		left: auto;
		right: calc(50% + var(--start));
		flex-direction: row-reverse;
		text-align: right;
	}
	.side::before {
		content: '';
		flex: none;
		width: 0.88em;
		border-top: 2px dotted currentColor;
	}
	.side span {
		max-width: 7.8em;
	}
</style>
