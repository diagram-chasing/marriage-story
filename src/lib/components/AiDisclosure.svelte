<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	type Entry = {
		assistance: 'none' | 'assisted' | 'heavy';
		label: string;
		work: string;
	};

	let { title, entries }: { title: string; entries: Entry[] } = $props();
</script>

<details class="group border-y border-current/20 font-sans text-sm">
	<summary
		class="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3 font-semibold underline-offset-4 hover:underline"
	>
		<h2>{title}</h2>
		<ChevronDown
			aria-hidden="true"
			class="size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform"
		/>
	</summary>
	<dl>
		{#each entries as entry (entry.label)}
			<div data-use={entry.assistance}>
				<dt>
					<span class="gauge" aria-hidden="true"><i></i><i></i><i></i></span>
					{entry.label}
				</dt>
				<dd>{entry.work}</dd>
			</div>
		{/each}
	</dl>
</details>

<style>
	summary::-webkit-details-marker {
		display: none;
	}
	dl {
		padding-bottom: 0.75rem;
		container-type: inline-size;
		display: grid;
		grid-template-columns: max-content 1fr;
		column-gap: clamp(1.25rem, 4vw, 2.75rem);
		line-height: 1.4;
	}
	dl > div {
		grid-column: 1/-1;
		display: grid;
		grid-template-columns: subgrid;
		align-items: center;
		padding-block: 0.57rem;
	}
	dl > div + div {
		border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
	}
	dt {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-weight: 500;
	}
	dd {
		color: var(--grey, #5e5b5a);
		text-wrap: pretty;
	}
	.gauge {
		display: inline-flex;
		gap: 2px;
	}
	i {
		width: 0.52rem;
		height: 0.32rem;
		background: color-mix(in srgb, currentColor 19%, transparent);
	}
	[data-use='assisted'] i:nth-child(-n + 2),
	[data-use='heavy'] i {
		background: currentColor;
	}
	@container (max-width: 29rem) {
		dl > div {
			grid-template-columns: 1fr;
			gap: 0.15rem;
		}
		dd {
			padding-inline-start: calc(2.21rem + 4px);
		}
	}
</style>
