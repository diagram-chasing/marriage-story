<script lang="ts">
	import type { StoryNumbers } from '$data/storyNumbers';
	import { SOURCE_URLS } from '$data/sources';
	import * as m from '$lib/paraglide/messages';
	import AiDisclosure from '$lib/components/AiDisclosure.svelte';
	import RichText from '$lib/components/RichText.svelte';

	let { numbers }: { numbers: StoryNumbers } = $props();
</script>

<footer id="sources">
	<h2 class="section-label">{m.sources()}</h2>
	<div class="notes">
		<p><RichText parts={m.notes_sharik.parts()} links={SOURCE_URLS} /></p>
		<p><RichText parts={m.notes_pdfs.parts()} links={SOURCE_URLS} /></p>
		<p><RichText parts={m.notes_groups.parts()} links={SOURCE_URLS} /></p>
		<p>
			<RichText
				parts={m.notes_excess.parts({
					listed: numbers.listed,
					actual: numbers.actual,
					expected: numbers.expected,
					difference: numbers.difference,
					shifted: numbers.shifted
				})}
			/>
		</p>
		<p>{m.notes_caveats()}</p>
		<p>{m.notes_sources_intro()}</p>
		<ul>
			<li><RichText parts={m.notes_source_migration.parts()} links={SOURCE_URLS} /></li>
			<li><RichText parts={m.notes_source_annapurna.parts()} links={SOURCE_URLS} /></li>
			<li><RichText parts={m.notes_source_appeals.parts()} links={SOURCE_URLS} /></li>
			<li><RichText parts={m.notes_source_families.parts()} links={SOURCE_URLS} /></li>
			<li><RichText parts={m.notes_source_bibi.parts()} links={SOURCE_URLS} /></li>
		</ul>
	</div>
	<AiDisclosure
		title={m.ai_title()}
		entries={[
			{ assistance: 'none', label: m.ai_none_label(), work: m.ai_none_work() },
			{ assistance: 'assisted', label: m.ai_assisted_label(), work: m.ai_assisted_work() },
			{ assistance: 'heavy', label: m.ai_heavy_label(), work: m.ai_heavy_work() }
		]}
	/>
</footer>

<style>
	footer {
		width: var(--story-column);
		margin: var(--figure-gap) auto var(--line);
		padding-top: var(--paragraph-gap);
		border-top: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
		font: 400 0.875rem/1.5 var(--sans);
		text-align: left;
		color: var(--ink);
	}
	h2 {
		font-weight: 600;
		margin-bottom: 0.6rem;
	}
	.notes {
		color: var(--grey);
		display: grid;
		gap: 0.7rem;
		margin-bottom: 1.3rem;
		text-wrap: pretty;
	}
	ul {
		display: grid;
		gap: 0.45rem;
		padding-left: 1.1rem;
		list-style: disc;
	}
	.notes :global(strong) {
		font-weight: 600;
		color: var(--ink);
	}
	.notes :global(a) {
		text-decoration: underline 1px;
		text-decoration-color: color-mix(in srgb, currentColor 48%, transparent);
		text-underline-offset: 0.18em;
	}
	.notes :global(a:is(:hover, :focus-visible)) {
		color: var(--ink);
	}
	footer:lang(hi) {
		line-height: 1.6;
	}
</style>
