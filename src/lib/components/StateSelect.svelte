<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import * as Select from '$lib/components/ui/select';

	let {
		items,
		value,
		label,
		onValueChange
	}: {
		items: { value: string; label: string }[];
		value: string;
		label: string;
		onValueChange: (value: string) => void;
	} = $props();
</script>

<Select.Root type="single" {items} {value} {onValueChange}>
	<Select.Trigger
		aria-label="{label} — {m.choose_state()}"
		class="state-trigger h-auto max-w-full rounded-none border-0 px-1 shadow-none"
	>
		<span class="state">{label}</span>
	</Select.Trigger>
	<Select.Content align="center" collisionPadding={8} class="state-menu">
		<Select.Group>
			{#each items as item (item.value)}
				<Select.Item value={item.value} label={item.label} />
			{/each}
		</Select.Group>
	</Select.Content>
</Select.Root>

<style>
	:global(.state-trigger[data-slot='select-trigger']) {
		height: auto;
		min-height: 44px;
		font: inherit;
		white-space: normal;
		outline-offset: -2px;
	}
	:global(.state-trigger svg) {
		color: var(--ink);
		opacity: 1;
	}
	.state {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: var(--grey);
		text-wrap: balance;
	}
	:global(button:is(:hover, [aria-expanded='true'])) .state {
		background: var(--mark);
	}
	:global(.state-menu[data-slot='select-content']) {
		width: min(90vw, 320px);
		max-height: min(50svh, var(--bits-select-content-available-height));
		border-radius: 2px;
		color: var(--ink);
		box-shadow: 0 4px 16px rgb(0 0 0 / 6%);
		animation: none;
	}
	:global(.state-menu [data-select-viewport]) {
		min-width: 0;
	}
	:global(.state-menu [data-slot='select-item']) {
		font: 400 1.125rem/1.25 var(--serif);
		min-height: 44px;
		padding-inline: 14px 32px;
		border-radius: 2px;
		cursor: pointer;
	}
	:global(.state-menu [data-slot='select-item'][aria-selected='true']) {
		font-weight: 600;
		color: var(--vio);
	}
	:global(.state-menu [data-slot='select-item'][data-highlighted]) {
		background: var(--mark);
	}
</style>
