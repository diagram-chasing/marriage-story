<script lang="ts">
	import * as m from '$lib/paraglide/messages';

	// All four reports concern West Bengal. Only the last attributes the deletion
	// to a change of name after marriage. The strike belongs to the roll alone.
	const families = [
		{
			name: m.family_sarika_name(),
			son: false,
			verb: m.family_sarika_verb(),
			detail: m.family_sarika_detail()
		},
		{
			name: m.family_umme_name(),
			son: false,
			verb: m.family_umme_verb(),
			detail: m.family_umme_detail()
		},
		{
			name: m.family_bibi_name(),
			son: true,
			verb: m.family_bibi_verb(),
			detail: m.family_bibi_detail()
		},
		{
			name: m.family_rekha_name(),
			son: true,
			verb: m.family_rekha_verb(),
			detail: m.family_rekha_detail()
		}
	];
</script>

<section class="family" id="household">
	<p>{m.families_intro()}</p>
	{#each families as person, i (person.name)}
		{#if person.son && !families[i - 1]?.son}
			<p id="sons">{m.families_sons_intro()}</p>
		{/if}
		<figure>
			<h2>
				<span class="subject"
					><s>{person.name}</s>{#if person.son}<span class="son">{m.son_suffix()}</span>{/if}</span
				>
				<em>{person.verb}</em>
			</h2>
			<figcaption>{person.detail}</figcaption>
		</figure>
	{/each}
</section>

<style>
	.family {
		--measure: min(25 * var(--body), 100%);
		--display: min(2.05 * var(--body), 3.1rem);
		--indent: calc(1.75 * var(--line));
		padding: var(--figure-gap) var(--gutter) 0;
		background: var(--invitation-gold);
		color: var(--mulberry);
	}
	.family p,
	figure {
		width: var(--measure);
		margin-inline: auto;
	}
	.family p {
		text-wrap: balance;
	}
	#sons {
		margin-top: calc(2.25 * var(--line));
		scroll-margin-top: 7svh;
	}
	figure {
		margin-top: calc(1.55 * var(--line));
	}
	h2 {
		font: 500 var(--display) / 1.12 var(--display-face);
	}
	h2:lang(en) {
		letter-spacing: -0.035em;
	}
	s {
		color: var(--vio);
		text-decoration-thickness: 0.055em;
	}
	.subject {
		display: block;
	}
	.son {
		white-space: nowrap;
		font-size: 0.9em;
		font-weight: 400;
	}
	h2 em,
	figcaption {
		margin-inline-start: var(--indent);
		text-wrap: pretty;
	}
	h2 em {
		display: block;
		margin-top: 0.12em;
		font-weight: 400;
		font-size: 0.74em;
		letter-spacing: -0.025em;
	}
	h2:lang(hi) {
		line-height: 1.32;
	}
	h2 em:lang(hi) {
		text-wrap: balance;
		font-size: 0.64em;
		font-style: normal;
		letter-spacing: normal;
	}
	figcaption {
		max-width: 25em;
		margin-top: 0.5em;
		font: var(--text-weight) clamp(1rem, 1.55vw, 1.32rem) / 1.42 var(--prose-face, var(--sans));
	}
	@media (max-width: 760px) {
		.family {
			--display: clamp(1.625rem, 7.65vw, 3.25rem);
			--indent: calc(1.25 * var(--line));
		}
	}
</style>
