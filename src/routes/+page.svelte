<script lang="ts">
	import proseFont from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2';
	import italicFont from '$lib/assets/pt-serif/italic.woff2';
	import corner from '$lib/assets/invitation-corner.png?quality=55&format=avif';
	import bouquet from '$lib/assets/invitation-bouquet.webp?quality=30&format=avif';
	import { unfold } from '$lib/components/story/unfold';
	import { onMount } from 'svelte';
	import ReadingMenu from '$lib/components/story/ReadingMenu.svelte';
	import { setupReading } from '$lib/components/story/reading.svelte';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import { storyNumbers } from '$data/storyNumbers';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';
	import { SITE_BASE, story } from '$lib/site';
	import SEO from '$lib/components/SEO.svelte';
	import { setVillage } from '$data/village';
	import type { PageProps } from './$types';
	import PublicationLogo from '$lib/components/PublicationLogo.svelte';
	import RichText from '$lib/components/RichText.svelte';
	import InvitationCouple from '$lib/components/story/InvitationCouple.svelte';
	import InvitationTitle from '$lib/components/story/InvitationTitle.svelte';
	import AtlasInvitation from '$lib/components/story/AtlasInvitation.svelte';
	import Notes from '$lib/components/story/Notes.svelte';
	import FourFamilies from '$lib/components/story/FourFamilies.svelte';
	import Welfare from '$charts/Welfare.svelte';
	import StateGaps from '$charts/map/StateGaps.svelte';
	import Panel from '$lib/components/story/Panel.svelte';
	import Excess from '$lib/components/story/Excess.svelte';
	import Rolls from '$lib/components/story/Rolls.svelte';
	import VoterCards from '$lib/components/story/VoterCards.svelte';

	const language = getLocale();
	const hi = language === 'hi';
	let article: HTMLElement;
	const reading = setupReading(() => article);
	const reader = $derived(reading.reader);
	let numbers = $state.raw(storyNumbers(language));
	onMount(() => {
		numbers = storyNumbers(language, navigator.language);
	});
	let { data }: PageProps = $props();
	const { displayName } = setVillage(data.pool, data.spellings);
	const month = story.publishTime || story.draftMonth;
</script>

<SEO
	canonicalUrl={hi ? SITE_BASE + '/hi' : SITE_BASE}
	seoTitle="{m.story_title()} — {story.siteName}"
	shareTitle={m.story_title()}
	seoDescription={m.story_description()}
	shareImgAlt={m.share_alt()}
/>
<svelte:head>
	{#if !hi}
		<link rel="preload" href={proseFont} as="font" type="font/woff2" crossorigin="anonymous" />
		<link rel="preload" href={italicFont} as="font" type="font/woff2" crossorigin="anonymous" />
	{/if}
	<link rel="alternate" hreflang="en" href={SITE_BASE} />
	<link rel="alternate" hreflang="hi" href={SITE_BASE + '/hi'} />
</svelte:head>

<article
	aria-label={m.article_label()}
	class="edition"
	style:--corner={`url("${corner}")`}
	style:--bouquet={`url("${bouquet}")`}
	class:reader
	bind:this={article}
>
	<Panel steps={['home', 'move', 'first', 'weddings', 'revision']}>
		{#snippet children(picture)}
			<div data-step="home">
				<div>
					<header class="mast" {@attach reader ? undefined : unfold}>
						<PublicationLogo wordmark />
						<h1><InvitationTitle {hi} title={m.story_title()} /></h1>
						<div class="credit">
							<span
								>{#each m.byline.parts() as part, idx (idx)}{#if part.type === 'text'}{part.value}{:else if part.type === 'markup-start' && part.name === 'authors'}{#each story.authors as author, i (author.link)}{i
												? ' ' + m.and_word() + ' '
												: ''}<a href={author.link} rel="author">{displayName(author.name)}</a
											>{/each}{/if}{/each}</span
							>
							<time datetime={month}
								>{new Date(month).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
									month: 'long',
									year: 'numeric',
									timeZone: 'Asia/Kolkata'
								})}</time
							>
						</div>
						<div class="invitation">
							<InvitationCouple />
						</div>
						<div class="imprint">
							<a class="meet" href="#families" aria-label={m.read_start()}>
								<ArrowDown size={24} strokeWidth={1.7} aria-hidden="true" />
							</a>
							<ReadingMenu />
						</div>
					</header>

					<p class="lead" id="families"><RichText parts={m.prose_home.parts()} /></p>
				</div>
				{@render picture(0)}
			</div>

			<div id="move" data-step="move">
				<p><RichText parts={m.prose_move.parts()} /></p>
				{@render picture(1)}
			</div>
			<div data-step="first">
				<p><RichText parts={m.prose_first.parts()} /></p>
				{@render picture(2)}
			</div>
			<div data-step="weddings">
				<p><RichText parts={m.prose_weddings.parts()} /></p>
				{@render picture(3)}
			</div>
			<div data-step="revision">
				<p><RichText parts={m.prose_revision.parts()} /></p>
				{@render picture(4)}
			</div>
		{/snippet}
	</Panel>

	<section class="chapter" id="siblings">
		<p><RichText parts={m.prose_siblings_method.parts()} /></p>
		<p class="finding"><RichText parts={m.prose_siblings_result.parts()} /></p>
		<Rolls kind="siblings" />
	</section>
	<section class="chapter" id="relative">
		<p>{m.prose_cards()}</p>
		<VoterCards />
		<Panel steps={['groups', 'shifted']}>
			{#snippet children(picture)}
				<div data-step="groups">
					<p><RichText parts={m.prose_groups.parts()} /></p>
					{@render picture(0)}
				</div>
				<div data-step="shifted">
					<p><RichText parts={m.prose_shifted.parts()} /></p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>
	<Excess {numbers} />
	<section class="chapter explore">
		<p>{m.prose_ratio_intro()}</p>
		<p class="ratio"><RichText parts={m.prose_ratio_numbers.parts()} /></p>
		<Panel steps={['ratio']} />
	</section>
	<section class="chapter" id="states">
		<Panel steps={['contrast']}>
			{#snippet children(picture)}
				<div data-step="UP">
					<p><RichText parts={m.prose_contrast_up.parts()} /></p>
					{@render picture(0)}
				</div>
				<div data-step="KL">
					<p><RichText parts={m.prose_contrast_kl.parts()} /></p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>

	<section class="chapter" id="state-gaps">
		<p>{m.gap_example()}</p>
		<p>{m.gap_regions()}</p>
		<StateGaps />
		<p class="gap-outro">{m.gap_finding()}</p>
	</section>

	<section class="chapter reprise">
		<Panel steps={['ajay', 'reverse']}>
			{#snippet children(picture)}
				<div data-step="ajay">
					<div>
						<p class="turn">{m.turn_women()}</p>
						<p><RichText parts={m.prose_ajay.parts()} /></p>
					</div>
					{@render picture(0)}
				</div>

				<div data-step="reverse">
					<p><RichText parts={m.prose_reverse.parts()} /></p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>
	<section class="chapter">
		<p><RichText parts={m.prose_meghalaya.parts()} /></p>
		<Rolls kind="meghalaya" />
	</section>

	<section class="chapter state-map" id="map">
		<h2 class="section-label">{m.map_heading()}</h2>
		<p>{m.map_prompt()}</p>
		<Panel steps={['end']} />
	</section>

	<section class="chapter" id="age">
		<Panel steps={['ages', 'twenties']}>
			{#snippet children(picture)}
				<div data-step="ages">
					<div>
						<p>{m.prose_ages()}</p>
					</div>
					{@render picture(0)}
				</div>

				<div data-step="twenties">
					<p><RichText parts={m.prose_twenties.parts()} /></p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>
	<section class="chapter explore">
		<p><RichText parts={m.prose_daughters.parts()} /></p>
		<Rolls kind="daughters" />
	</section>

	<section class="chapter" id="check">
		<Panel steps={['link', 'letter']}>
			{#snippet children(picture)}
				<div data-step="link">
					<div>
						<p class="review"><RichText parts={m.prose_link_intro.parts()} /></p>
						<p>{m.prose_link_detail()}</p>
					</div>
					{@render picture(0)}
				</div>

				<div data-step="letter">
					<p>{m.prose_letter()}</p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>
	<section class="chapter">
		<p class="finding"><RichText parts={m.prose_notices.parts()} /></p>
		<h2 class="section-label">{m.up_notices({ count: 357 })}</h2>
		<Panel steps={['notices']} />
	</section>

	<div class="paperwork">
		<section class="chapter" id="address">
			<Panel steps={['update', 'transfer']}>
				{#snippet children(picture)}
					<div data-step="update">
						<div>
							<p class="turn"><RichText parts={m.turn_address.parts()} /></p>
							<p><RichText parts={m.prose_update.parts()} /></p>
						</div>
						{@render picture(0)}
					</div>

					<div data-step="transfer">
						<p><RichText parts={m.prose_transfer.parts()} /></p>
						{@render picture(1)}
					</div>
				{/snippet}
			</Panel>
		</section>
		<section class="chapter">
			<p><RichText parts={m.prose_again.parts()} /></p>
			<Panel steps={['again']} />
			<p>{m.prose_trace()}</p>
			<p><RichText parts={m.prose_applications.parts()} /></p>
		</section>

		<hr class="flower-divider" />
		<section class="chapter" id="forms">
			<p><RichText parts={m.prose_forms.parts()} /></p>
			<Panel steps={['forms']} />
		</section>
		<section class="chapter" id="welfare">
			<p><RichText parts={m.prose_welfare_intro.parts()} /></p>
			<p><RichText parts={m.prose_welfare_scheme.parts({ support: numbers.support })} /></p>
			<Welfare />
		</section>
		<FourFamilies />
	</div>
	<section class="chapter" id="kolkata">
		<Panel steps={['mismatch', 'care']}>
			{#snippet children(picture)}
				<div data-step="mismatch">
					<div>
						<p><RichText parts={m.prose_mismatch.parts()} /></p>
					</div>
					{@render picture(0)}
				</div>

				<div data-step="care">
					<p><RichText parts={m.prose_care.parts({ insurance: numbers.insurance })} /></p>
					{@render picture(1)}
				</div>
			{/snippet}
		</Panel>
	</section>

	<AtlasInvitation />
	<Notes {numbers} />
</article>

<style>
	.edition,
	:global(main:has(.edition) + footer) {
		--body: clamp(1.25rem, 1rem + 0.8vw, 1.68rem);
		--gutter: clamp(20px, 5vw, 52px);
		--story-column: min(25 * var(--body), 100% - 2 * var(--gutter));
	}
	:global(main:has(.edition) + footer) {
		width: var(--story-column);
	}
	.edition {
		--number: clamp(1.85rem, 1.4rem + 1.7vw, 2.9rem);
		--label-size: clamp(0.9375rem, 1.14vw, 1.05rem);
		/* Use the prose line throughout, including inside smaller captions.
		   Viewport heights control scroll travel, not the space between ideas. */
		--leading: 1.42;
		--line: calc(var(--body) * var(--leading));
		--label-gap: calc(var(--line) / 4);
		--caption-gap: calc(var(--line) / 2);
		--paragraph-gap: calc(3 * var(--line) / 4);
		--plot-gap: calc(1.5 * var(--line));
		--quote-gap: calc(2 * var(--line));
		--figure-gap: calc(3 * var(--line));
		--section-gap: calc(4 * var(--line));
		font: 400 var(--body) / var(--leading) var(--serif);
		color: var(--ink);
		overflow-anchor: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:has(.edition:not(.reader) :is(#move, #families):target)) {
			scroll-behavior: smooth;
		}
	}
	:global(html:has(.edition)) {
		scroll-padding: 16px;
	}
	h1 {
		font: 700 clamp(2.35rem, min(11.55vw, 9svh), 5.15rem) / 1.06 var(--serif);
		letter-spacing: -0.042em;
	}
	time {
		color: var(--grey);
	}
	a {
		text-decoration: underline 1px #aaa;
		text-underline-offset: 0.2em;
	}
	p {
		width: var(--story-column);
		margin-inline: auto;
		text-wrap: pretty;
	}
	p + p {
		margin-top: var(--paragraph-gap);
	}
	.finding {
		text-wrap: balance;
	}
	.finding:first-child {
		font-size: calc(1.11 * var(--body));
		font-weight: 470;
	}
	p :global(strong:not(.cut)) {
		color: var(--emphasis);
		font-weight: 660;
	}
	.finding :global(strong),
	[data-step='twenties'] :global(strong),
	[data-step='revision'] :global(strong) {
		white-space: nowrap;
	}
	/* Keep the age range and comparisons intact on the narrower measure. */
	@media (max-width: 760px) {
		#siblings > p,
		.ratio,
		.finding:first-child {
			font-size: var(--body);
		}
	}
	[data-step='revision'] p,
	[data-step='twenties'] p,
	.ratio,
	.edition:lang(hi) p {
		text-wrap: balance;
	}
	#state-gaps {
		--gap-size: clamp(0.875rem, 1.3vw, 1.0625rem);
	}
	.state-map h2 {
		margin: 0 auto var(--caption-gap);
	}
	.lead,
	.state-map p {
		text-align: center;
		text-wrap: balance;
	}
	.mast {
		min-height: 100svh;
		padding: clamp(28px, 5svh, 68px) 0 clamp(24px, 4svh, 56px);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	.mast h1 {
		margin-top: clamp(20px, 9.5svh, 120px);
		margin-bottom: var(--caption-gap);
	}
	.mast h1:lang(en) {
		/* Account for the right overhang of the curved title. */
		translate: -0.85% 0;
	}
	.invitation {
		display: block;
		width: 100%;
		margin-block: auto;
		padding-block: var(--caption-gap);
		--couple-size: clamp(1.625rem, min(9.3vw, 7svh), 4.5rem);
	}
	.invitation::before,
	.credit:not(:has(:focus-visible)),
	.imprint:not(:has(:focus-visible)) {
		opacity: var(--invitation, 1);
	}
	.mast:global(.departed) :is(.imprint, .credit) {
		pointer-events: none;
	}
	.invitation::before {
		content: '';
		display: block;
		width: min(38vw, 17svh, 165px);
		aspect-ratio: 381 / 150;
		margin: 0 auto clamp(8px, 1.7svh, 20px);
		background: var(--bouquet) center / contain no-repeat;
	}
	.meet {
		grid-area: 1 / 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
	}
	.lead {
		opacity: var(--introduction, 1);
		max-width: 22em;
		min-height: var(--room);
		align-content: center;
		padding-block: var(--paragraph-gap);
	}
	.imprint {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		width: 100%;
		padding-inline: clamp(24px, 4vw, 80px);
	}
	.credit {
		display: flex;
		align-items: baseline;
		justify-content: center;
		flex-wrap: wrap;
		column-gap: 0.6em;
		width: var(--story-column);
		padding-bottom: clamp(8px, 2svh, 20px);
		font: 400 clamp(0.8125rem, 1.2vw, 1rem) / 1.4 var(--serif);
	}
	.credit time::before {
		content: '·';
		margin-right: 0.6em;
	}
	.mast a {
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
	}
	@media (max-aspect-ratio: 3/5) {
		.mast {
			padding-block: 7svh 5svh;
		}
		.mast h1 {
			margin-top: 8svh;
		}
	}
	@media (max-height: 710px), (min-width: 761px) and (max-height: 820px) {
		.mast {
			padding-block: 4svh;
		}
		.mast h1 {
			margin-top: 4svh;
		}
		.invitation {
			padding-block: var(--label-gap);
		}
	}
	/* Keep the title and couple together. Split the remaining space
	   between the wordmark above and the imprint below. */
	@media (max-width: 760px) {
		.mast h1 {
			margin-top: auto;
		}
		.invitation {
			margin-top: clamp(12px, 4svh, 40px);
		}
	}
	@media (max-height: 540px), (min-width: 500px) and (max-height: 740px) {
		.invitation::before {
			display: none;
		}
	}
	.edition :global(.turn) {
		color: var(--pink);
		font: italic 400 clamp(1.45rem, 7.65vw, 3rem) / 1.16 var(--display-face);
		letter-spacing: -0.03em;
		text-wrap: balance;
	}
	.turn + p {
		margin-top: var(--caption-gap);
	}
	.review :global(em) {
		font-family: var(--display-face);
		color: var(--pink);
		font-size: 1.13em;
		line-height: 1;
		white-space: nowrap;
	}
	.edition:lang(hi) :global(.turn),
	.edition:lang(hi) .review :global(em) {
		font-style: normal;
		font-weight: 600;
		line-height: 1.35;
	}
	.edition:lang(hi) :global(.turn) {
		font-size: 1.24em;
	}
	/* A figure and its caption share one margin on either side. */
	.chapter,
	.chapter > p + :global(:is(.sequence, .roll)),
	.chapter :global(.sequence + p) {
		margin-top: var(--figure-gap);
	}
	.chapter > .finding + :global(.roll),
	.finding + h2 {
		margin-top: var(--quote-gap);
	}
	/* Household drawings include space above and below the two houses. */
	#check + .chapter,
	#address + .chapter {
		margin-top: var(--plot-gap);
	}
	/* The address and benefits paperwork uses the invitation's second ink as paper. */
	.paperwork {
		--background: var(--invitation-gold);
		--emphasis: #632046;
		--ink: var(--mulberry);
		--vio: #861840;
		--grey: #64424a;
		--route: #6a2446;
		--mark: var(--mulberry);
		--name-highlight: var(--pink);
		color-scheme: light;
		color: var(--ink);
		background: var(--background);
		margin-top: var(--section-gap);
		padding-bottom: var(--figure-gap);
	}
	#forms > p,
	#address + .chapter > p:not(:first-child) {
		font-size: var(--body);
		font-weight: 400;
	}
	.paperwork #address {
		margin-top: 0;
	}
	.edition .paperwork .turn {
		color: var(--vio);
	}
	.paperwork .flower-divider {
		background: var(--route);
	}
	.flower-divider {
		width: 6.5em;
		height: var(--figure-gap);
		margin: 0 auto;
		border: 0;
		background: var(--pink);
		mask:
			url('../lib/assets/invitation-flower.png') center / 1.1em 1.1em no-repeat,
			linear-gradient(#0008, #0008) left center / 2em 1px no-repeat,
			linear-gradient(#0008, #0008) right center / 2em 1px no-repeat;
	}
	.flower-divider + .chapter {
		margin-top: 0;
	}
	/* Standalone interactive charts get a full section break on both sides. */
	.chapter.explore > p + :global(:last-child),
	.explore + .chapter,
	#states {
		margin-top: var(--section-gap);
	}
	.reprise {
		position: relative;
		margin-block: var(--figure-gap) 0;
		padding-block: var(--figure-gap) var(--line);
	}
	#state-gaps .gap-outro {
		margin-top: var(--quote-gap);
	}
	.reprise + .chapter {
		margin-top: var(--quote-gap);
	}
	.reprise .turn {
		color: var(--route);
	}
	.state-map {
		margin-top: var(--section-gap);
		--figure-gap: var(--line);
	}
	.chapter h2 + :global(.sequence) {
		margin-top: var(--line);
	}
	.edition :global(.cut) {
		color: var(--vio);
	}
	h2 {
		margin: var(--figure-gap) auto 0;
		text-align: center;
		width: min(100% - var(--gutter) * 2, 36em);
	}
	.edition:lang(hi) {
		--leading: 1.5;
	}
	.edition:lang(hi) h1 {
		letter-spacing: normal;
		line-height: var(--leading);
	}
	@media (max-height: 710px) {
		.edition:lang(hi) h1 {
			line-height: 1.25;
		}
	}
	@media (max-width: 760px) {
		.edition,
		:global(main:has(.edition) + footer) {
			--body: clamp(1.125rem, 5.15vw, 1.375rem);
			--gutter: clamp(18px, 5.3vw, 26px);
		}
	}
	.reader .paperwork {
		padding-top: var(--figure-gap);
	}
</style>
