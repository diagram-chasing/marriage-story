<script lang="ts">
	type Entry = {
		code: string;
		name: string;
		gap: number;
		label: string;
		jump: number;
		anchor: boolean;
	};
	let { ranked }: { ranked: Entry[] } = $props();
	// Separate close runs where there is a break of at least two points.
	function clusters(rows: Entry[]) {
		const groups: Entry[][] = [];
		for (const row of rows) {
			if (!groups.length || row.jump >= 2 || row.gap === 0) groups.push([]);
			groups.at(-1)!.push(row);
		}
		return groups;
	}
</script>

<div class="cloud">
	{#each clusters(ranked) as group (group[0].code)}
		<div class="run" style:--jump={group[0].jump} class:bottom={group[0].gap === 0}>
			{#each group as state (state.code)}
				<span
					class:anchor={state.anchor}
					class:negative={state.gap < 0}
					class:equal={state.gap === 0}
					style:--size={Math.pow(Math.abs(state.gap) / ranked[0].gap, 1.55)}
				>
					{state.name}<b>{state.label}</b>
				</span>
			{/each}
		</div>
	{/each}
</div>

<style>
	.cloud {
		container-type: inline-size;
		margin: 0;
		font-family: var(--display-face);
	}
	.run {
		text-align: left;
		margin-top: calc(var(--jump) * 0.19em);
		display: flex;
		flex-wrap: wrap;
		column-gap: 1.1em;
		align-items: baseline;
	}
	.bottom {
		margin-top: 1.2em;
	}
	span {
		font-size: calc(1em + var(--size) * min(1.95em, 6.1cqi));
		max-width: 100%;
		display: inline-block;
		line-height: 1.17;
		margin-block: 0.14em;
		letter-spacing: -0.022em;
		text-wrap: balance;
		color: var(--ink);
	}
	span:lang(hi) {
		letter-spacing: normal;
		line-height: 1.45;
	}
	b {
		color: var(--vio);
		font: 600 max(0.875rem, 0.56em) / 1 var(--sans);
		vertical-align: 0.18em;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0;
		margin-left: 0.36em;
	}
	.anchor,
	.anchor b {
		color: var(--invitation-gold);
		font-weight: 700;
	}
	.equal b {
		color: var(--grey);
	}
	.negative,
	.negative b {
		color: var(--pink);
	}
	@media (max-width: 480px) {
		.run {
			column-gap: 0.9em;
		}
	}
	@media (hover: hover) {
		span:hover,
		span:hover b {
			color: var(--invitation-gold);
		}
	}
</style>
