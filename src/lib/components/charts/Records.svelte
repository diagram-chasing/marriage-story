<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { displayName } from '$data/localize';
	import { fields, entries } from '$data/households';
</script>

<section class="entry-list" aria-label={m.records()}>
	{#each entries as values, side (side)}
		<div class="record">
			<header>
				<span class="imprint">{side ? m.new_entry() : m.old_entry()}</span>
				<h3>
					{#if side}
						<mark class="roll-name">{displayName('Meena')}</mark>
					{:else}
						<del class="roll-name shifted">{displayName('Meena')}</del>
					{/if}
				</h3>
			</header>
			{#each fields as label, i (i)}
				<p><small>{label()}</small><span class="different">{values[i]()}</span></p>
			{/each}
		</div>
	{/each}
</section>

<style>
	.entry-list {
		width: min(100%, 25 * var(--body));
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		column-gap: min(4cqw, var(--line));
		row-gap: 0;
	}
	.record {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		gap: min(4.5cqh, 24px);
		align-content: start;
		justify-items: center;
	}
	header {
		display: grid;
		justify-items: center;
		gap: 0.25em;
	}
	.imprint {
		font: 600 var(--label-size) / 1.35 var(--serif);
		color: var(--route);
	}
	.imprint:lang(en) {
		font-size: calc(0.9 * var(--label-size));
		line-height: 1.5;
		text-transform: uppercase;
		letter-spacing: 0.075em;
	}
	mark {
		background: var(--mulberry);
		color: var(--name-highlight);
	}
	h3 > * {
		position: relative;
	}
	h3 {
		display: grid;
		font-size: var(--number);
	}
	p {
		font: 500 clamp(1rem, 2vw, 1.35rem) / 1.22 var(--serif);
	}
	small {
		display: block;
		font: 500 var(--label-size) / 1.35 var(--sans);
		margin-bottom: 0.24em;
		color: var(--grey);
	}
	.different {
		padding-inline: 0.12em;
		border-radius: 2px;
	}

	@media (max-width: 760px) {
		.record {
			gap: 1.65cqh;
		}
	}
	@media (max-height: 700px) {
		.record {
			gap: 1.4cqh;
		}
	}
	@media (max-height: 500px) and (orientation: landscape) {
		.record {
			gap: 2px;
		}
		small {
			display: inline;
			margin-right: 0.5em;
		}
	}
	@media (max-width: 600px) and (orientation: portrait) {
		.record {
			gap: min(5cqh, 28px);
		}
	}
	@container (max-height:390px) {
		.record {
			gap: 3.2cqh;
		}
	}
	@container (max-height:265px) {
		.record {
			gap: 0.8cqh;
		}
	}
</style>
