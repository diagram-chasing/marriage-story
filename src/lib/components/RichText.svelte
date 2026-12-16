<script lang="ts">
	import type { MessagePart } from '$lib/paraglide/runtime';

	type Node = string | { tag: string; children: Node[] };

	let {
		parts,
		links = {},
		rel,
		target
	}: {
		parts: MessagePart[];
		links?: Record<string, string>;
		rel?: string;
		target?: string;
	} = $props();

	function parseParts(items: MessagePart[]): Node[] {
		const root: Node[] = [];
		const stack: { tag: string; children: Node[] }[] = [];
		const current = () => (stack.length ? stack[stack.length - 1].children : root);

		for (const part of items) {
			if (part.type === 'text') {
				current().push(part.value);
			} else if (part.type === 'markup-start') {
				const node = { tag: part.name, children: [] };
				current().push(node);
				stack.push(node);
			} else if (part.type === 'markup-end' && stack.length) {
				stack.pop();
			}
		}
		return root;
	}

	const tree = $derived(parseParts(parts));
</script>

{#snippet renderNodes(items: Node[])}
	{#each items as node, i (i)}
		{#if typeof node === 'string'}
			{node}
		{:else if node.tag === 'strong' || node.tag === 'except'}
			<strong>{@render renderNodes(node.children)}</strong>
		{:else if node.tag === 'cut'}
			<strong class="cut">{@render renderNodes(node.children)}</strong>
		{:else if node.tag === 'shifted'}
			<strong class="shifted">{@render renderNodes(node.children)}</strong>
		{:else if node.tag === 'strong_together'}
			<strong class="together">{@render renderNodes(node.children)}</strong>
		{:else if node.tag === 'together'}
			<span class="together">{@render renderNodes(node.children)}</span>
		{:else if node.tag === 'em'}
			<em>{@render renderNodes(node.children)}</em>
		{:else if links[node.tag]}
			<a href={links[node.tag]} {target} {rel}>{@render renderNodes(node.children)}</a>
		{:else}
			{@render renderNodes(node.children)}
		{/if}
	{/each}
{/snippet}

{@render renderNodes(tree)}
