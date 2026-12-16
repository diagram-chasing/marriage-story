<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { names } from '$data/names';
	import { displayName, stateName } from '$data/localize';
	import { percent } from '$data/percent';
	import { comparison, region } from '$charts/rolls/comparisons';
	import { groups, daughters } from '$data/figures.json';
	import { MediaQuery } from 'svelte/reactivity';

	import NameBlock from './NameBlock.svelte';
	const narrow = new MediaQuery('(max-width: 760px)');
	let {
		kind,
		step = 0,
		print
	}: {
		step?: number;
		print?: boolean;
		kind: 'siblings' | 'groups' | 'contrast' | 'meghalaya' | 'daughters';
	} = $props();
	const filters = [
		['all', m.all_reasons()],
		['shift', m.shifted()],
		['other', m.other_reasons()]
	] as const;
	let reason = $derived<'all' | 'shift' | 'other'>(step ? 'shift' : 'all');
	let selected = $derived(step ? 'KL' : 'UP');
	let age = $state(2);
	const women = names[0].map(displayName);
	const men = names[1].map(displayName);
	const sets = [
		{ label: m.group_parent_women(), list: women, rates: groups.daughter },
		{ label: m.group_husband(), list: women.slice(50), rates: groups.wife },
		{ label: m.group_parent_men(), list: men, rates: groups.son }
	];
	let entries = $derived(
		kind === 'groups'
			? sets.map((s) => ({ ...s, rate: s.rates[reason] }))
			: kind === 'daughters'
				? []
				: comparison(kind, selected).sheets
	);
</script>

<div class="roll" data-roll={kind}>
	{#if kind === 'siblings' && !print}<h2 class="section-label">{m.siblings_caption()}</h2>
	{:else if kind === 'groups'}<h2 class="section-label">{m.group_label()}</h2>
	{:else if kind === 'daughters'}<h2 class="section-label">{m.up_parent()}</h2>
	{/if}
	{#if kind === 'daughters'}
		{@const row = daughters[age]}
		<div class="choices" role="group" aria-label={m.age_group()}>
			{#each daughters as d, i (d.age)}
				<button aria-pressed={age === i} onclick={() => (age = i)}><span>{d.age}</span></button>
			{/each}
		</div>
		<div class="subset">
			<NameBlock list={women} rate={row.left} shifted={row.right} />
			<div aria-live="polite">
				<span>{m.left_off()}</span>
				<b class="total">{percent(row.left)}</b>
				<span>{m.marked_moved()}</span>
				<b>{percent(row.right)}</b>
			</div>
		</div>
	{:else}
		{#if kind === 'groups'}
			<div class="choices" role="group" aria-label={m.removal_reasons()}>
				{#each filters as [value, label] (value)}
					<button aria-pressed={reason === value} onclick={() => (reason = value)}
						><span>{label}</span></button
					>
				{/each}
			</div>
		{:else if kind === 'contrast'}
			{@const state = region(selected)}
			<div class="state-name">{stateName(state)}</div>
			{#if state.local != null}
				<div class="local" aria-live="polite">
					{m.local_married_share({ share: state.local })}
				</div>
			{/if}
		{/if}
		<div class="cluster" class:three={kind === 'groups'} aria-live="polite">
			{#each entries as item, i (item.label)}
				<figure>
					<figcaption><span>{item.label}</span><b>{percent(item.rate)}</b></figcaption>
					<NameBlock
						compact={kind === 'groups' && narrow.current}
						sequential={kind === 'siblings' || kind === 'meghalaya'}
						sibling={kind === 'siblings' && !print ? displayName(i ? 'Ravi' : 'Meena') : undefined}
						{print}
						list={item.list}
						rate={item.rate}
					/>
				</figure>
			{/each}
		</div>
	{/if}
</div>

<style>
	.roll {
		margin-inline: auto;
		width: min(100% - 2 * var(--gutter), 1140px);
		text-align: center;
		font: 500 var(--label-size) / 1.32 var(--sans);
		color: var(--ink);
	}
	h2 {
		margin-bottom: var(--line);
	}
	.roll:has(.choices) h2 {
		margin-bottom: var(--caption-gap);
	}
	.cluster {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: clamp(22px, 5vw, 76px);
	}
	figure {
		width: min(42%, 42svh, 420px);
		min-width: 0;
		display: flex;
		align-items: center;
		flex-direction: column;
		gap: var(--paragraph-gap);
	}
	.three figure {
		width: min(31%, 39svh, 345px);
	}
	figcaption {
		display: grid;
		justify-items: center;
		gap: var(--label-gap);
		text-wrap: balance;
	}
	.cluster :global(svg) {
		width: 100%;
	}
	:global(.edition) .cluster:not(.three) figcaption span {
		font: 600 1.2em / 1.1 var(--serif);
	}
	:global(.edition) .cluster:not(.three) figcaption span:lang(en) {
		font: italic 400 1.32em / 1 var(--serif);
	}
	b {
		display: block;
		font: 700 var(--number) / 1.07 var(--serif);
		letter-spacing: -0.035em;
		color: var(--vio);
	}
	.choices {
		display: flex;
		justify-content: center;
		align-items: center;
		flex-wrap: wrap;
		gap: 0 0.45em;
		margin-bottom: var(--plot-gap);
	}
	button {
		min-height: 44px;
		font: 400 clamp(1rem, 1.5vw, 1.25rem) / 1.2 var(--serif);
	}
	button span {
		display: inline-block;
		padding: 0.27em 0.42em;
		text-decoration: underline 1px;
		text-underline-offset: 0.2em;
	}
	button[aria-pressed='true'] span {
		text-decoration: none;
		background: var(--pink);
		color: var(--mulberry);
		font-weight: 700;
	}
	.state-name {
		min-height: 44px;
		align-items: center;
		display: flex;
		justify-content: center;
		font: 700 var(--body) / 1.15 var(--serif);
	}
	.state-name + .cluster {
		margin-top: var(--paragraph-gap);
	}
	.local {
		max-width: 36em;
		margin: var(--label-gap) auto var(--paragraph-gap);
		color: var(--grey);
		text-wrap: balance;
	}
	.subset {
		display: flex;
		gap: clamp(1rem, 6vw, 96px);
		align-items: center;
		justify-content: center;
		text-align: left;
	}
	.subset :global(svg) {
		width: min(52%, 45svh, 425px);
	}
	.subset b {
		margin-top: var(--label-gap);
	}
	.total {
		color: var(--ink);
		margin-bottom: var(--line);
	}
	@media (min-width: 761px) {
		.roll[data-roll='contrast'] figure {
			width: min(38%, 36svh, 415px);
		}
		.roll:is([data-roll='groups'], [data-roll='contrast']) figure {
			gap: var(--caption-gap);
		}
	}
	@media (max-width: 760px) {
		.cluster {
			flex-direction: column;
			align-items: center;
			gap: var(--line);
		}
		figure,
		.three figure {
			width: 100%;
			flex-direction: row-reverse;
			justify-content: center;
			gap: clamp(12px, 5vw, 26px);
		}

		.cluster :global(svg) {
			width: min(62%, 245px);
		}
		.three :global(svg) {
			width: min(58%, 30svh, 272px);
		}
		.roll[data-roll='contrast'] .cluster :global(svg) {
			width: min(62%, 24svh, 255px);
		}
		figcaption {
			flex: 1;
			text-align: left;
			justify-items: start;
			max-width: 11em;
		}
		.three figcaption span {
			max-width: 9.8em;
		}
		.choices {
			gap: 0 4px;
			margin-bottom: var(--line);
		}
		.choices button {
			font-size: 0.96rem;
		}
		.local {
			min-height: 1.4em;
		}
		.subset {
			gap: 12px;
		}
		.subset :global(svg) {
			width: 56%;
			flex: none;
		}
		.subset span {
			display: block;
			text-wrap: balance;
		}
	}
	@media (max-height: 700px) {
		.roll[data-roll='groups'] .choices {
			margin-bottom: var(--caption-gap);
			gap: 0;
		}
		.roll[data-roll='groups'] button {
			font-size: 0.9rem;
		}
		.roll[data-roll='contrast'] .local {
			margin-block: 0 var(--label-gap);
		}
		.roll:is([data-roll='groups'], [data-roll='contrast']) .cluster {
			gap: var(--caption-gap);
		}
		.roll :is(.three figcaption, .state-name) {
			line-height: 1.1;
		}
	}
</style>
