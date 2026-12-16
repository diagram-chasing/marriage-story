<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { displayName } from '$data/localize';

	// Illustrative roll entries. The serials and masked IDs are fictional.
	const entries = [
		{ name: 'Meena', relation: m.sample_father, serial: '562', id: 'WKH•••••28' },
		{ name: 'Sunita', relation: m.sample_husband, serial: '563', id: 'WKH•••••46' }
	];
</script>

<figure aria-label={m.sample_cards()}>
	{#each entries as entry (entry.name)}
		<div class="entry">
			<header aria-hidden="true"><span>{entry.serial}</span><span>{entry.id}</span></header>
			<div class="record">
				<dl>
					<dt>{m.sample_name()}</dt>
					<dd>{displayName(entry.name)}</dd>
					<dt class="relation">{entry.relation()}</dt>
					<dd>{displayName('Ramesh')}</dd>
					<dt>{m.sample_house()}</dt>
					<dd>{m.house_a()}</dd>
				</dl>
				<span class="photo" aria-hidden="true">{m.sample_photo()}</span>
			</div>
		</div>
	{/each}
</figure>

<style>
	figure {
		width: min(100% - 2 * var(--gutter), 840px);
		margin: var(--quote-gap) auto;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: min(6vw, 82px);
		container-type: inline-size;
	}
	.entry {
		font: 400 clamp(1rem, 2.25cqw, 1.2rem) / 1.5 var(--sans);
		font-variant-numeric: tabular-nums;
	}
	header,
	.photo {
		color: var(--roll-ink);
		font-size: 0.85em;
	}
	header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.4em;
		letter-spacing: 0.045em;
	}
	.record {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	dl {
		display: grid;
		grid-template-columns: 8.1em auto;
		column-gap: 0.55em;
	}
	dt {
		display: flex;
		justify-content: space-between;
		color: var(--grey);
	}
	dt::after {
		content: ':';
		color: var(--roll-ink);
	}
	.relation {
		color: var(--invitation-gold);
		font-weight: 600;
	}
	dd {
		font-weight: 500;
	}
	.photo {
		width: 5em;
		text-align: center;
	}
	@media (max-width: 760px) {
		figure {
			grid-template-columns: 100%;
			max-width: 380px;
			gap: var(--line);
		}
		.entry {
			font-size: clamp(0.9375rem, 4.9cqw, 1.2rem);
		}
	}
</style>
